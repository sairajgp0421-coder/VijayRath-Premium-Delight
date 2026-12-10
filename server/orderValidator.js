import { ServerDB } from './dbAdapter.js';

// Fallback catalog in case Firestore products collection is empty or offline
const CATALOG_FALLBACK = [
  {
    id: 'prod-ratlami-sev',
    name: 'Special Ratlami Sev',
    price: 140,
    discount_price: 130,
    variants: [
      { id: 'v-ratlami-250g', weight_label: '250g', price: 140, discount_price: 130 },
      { id: 'v-ratlami-500g', weight_label: '500g', price: 270, discount_price: 250 },
      { id: 'v-ratlami-1kg', weight_label: '1kg', price: 520, discount_price: 480 }
    ]
  },
  {
    id: 'prod-ujjaini-sev',
    name: 'Ujjaini Sev',
    price: 130,
    discount_price: 120,
    variants: [
      { id: 'v-ujjaini-250g', weight_label: '250g', price: 130, discount_price: 120 },
      { id: 'v-ujjaini-500g', weight_label: '500g', price: 250, discount_price: 230 },
      { id: 'v-ujjaini-1kg', weight_label: '1kg', price: 480, discount_price: 450 }
    ]
  },
  {
    id: 'prod-indori-poha-mix',
    name: 'Indori Poha Masala Mix',
    price: 110,
    discount_price: 99,
    variants: [
      { id: 'v-poha-200g', weight_label: '200g', price: 110, discount_price: 99 },
      { id: 'v-poha-500g', weight_label: '500g', price: 260, discount_price: 240 }
    ]
  },
  {
    id: 'prod-shahi-mixture',
    name: 'Shahi Royal Mixture',
    price: 160,
    discount_price: 150,
    variants: [
      { id: 'v-shahi-250g', weight_label: '250g', price: 160, discount_price: 150 },
      { id: 'v-shahi-500g', weight_label: '500g', price: 310, discount_price: 290 }
    ]
  }
];

export async function validateAndRecalculateOrder(payload) {
  const { customer, address, items, couponCode, redeemedPoints = 0, userId, notes } = payload;

  // 1. Validate Customer & Delivery Address
  if (!customer?.full_name?.trim()) {
    throw new Error('Customer full name is required.');
  }
  if (!customer?.phone?.trim() || !/^\+?[0-9]{10,14}$/.test(customer.phone.replace(/[\s-]/g, ''))) {
    throw new Error('A valid 10-digit mobile number is required for UPI payments.');
  }
  if (!address?.address_line1?.trim()) {
    throw new Error('Delivery address line is required.');
  }
  if (!address?.pincode?.trim() || !/^\d{6}$/.test(address.pincode.trim())) {
    throw new Error('A valid 6-digit delivery pincode is required.');
  }

  // 2. Validate Items
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Your cart is empty. Please add items to checkout.');
  }

  let verifiedSubtotal = 0;
  const verifiedOrderItems = [];

  for (const item of items) {
    const qty = parseInt(item.quantity, 10);
    if (isNaN(qty) || qty <= 0) {
      throw new Error(`Invalid item quantity for ${item.product_name || 'cart item'}`);
    }

    // Attempt authoritative database product fetch
    let product = await ServerDB.getProduct(item.product_id);
    if (!product) {
      product = CATALOG_FALLBACK.find(p => p.id === item.product_id || p.name === item.product_name);
    }

    if (!product) {
      // If product not found in db or fallback, use client metadata but safely sanitize
      console.warn(`[Order Validator] Product ${item.product_id} not in catalog. Using sanitized item.`);
      const price = Number(item.unit_price) || 100;
      const lineTotal = price * qty;
      verifiedSubtotal += lineTotal;
      verifiedOrderItems.push({
        product_id: item.product_id || 'unknown',
        variant_id: item.variant_id || 'default',
        product_name: String(item.product_name || 'VijayRath Item'),
        product_image: item.product_image || '/placeholder.png',
        weight_label: item.weight_label || 'Standard',
        unit_price: price,
        quantity: qty,
        total_price: lineTotal
      });
      continue;
    }

    // Determine variant and price authoritatively
    let unitPrice = product.discount_price || product.price;
    let weightLabel = 'Standard';

    if (Array.isArray(product.variants) && product.variants.length > 0) {
      const variant = product.variants.find(
        v => v.id === item.variant_id || v.weight_label === item.weight_label
      ) || product.variants[0];

      unitPrice = variant.discount_price || variant.price || unitPrice;
      weightLabel = variant.weight_label || weightLabel;
    }

    const lineTotal = unitPrice * qty;
    verifiedSubtotal += lineTotal;

    verifiedOrderItems.push({
      product_id: product.id,
      variant_id: item.variant_id || 'default',
      product_name: product.name,
      product_image: product.image_url || item.product_image || '/placeholder.png',
      weight_label: weightLabel,
      unit_price: unitPrice,
      quantity: qty,
      total_price: lineTotal
    });
  }

  // 3. Recalculate Coupon Discount
  let verifiedDiscount = 0;
  let appliedCouponCode = undefined;

  if (couponCode && typeof couponCode === 'string') {
    const coupon = await ServerDB.getCoupon(couponCode);
    if (coupon && coupon.is_active) {
      const minOrder = Number(coupon.min_order_value) || 0;
      if (verifiedSubtotal >= minOrder) {
        if (coupon.type === 'PERCENTAGE') {
          const calculated = (verifiedSubtotal * (Number(coupon.value) || 0)) / 100;
          const maxDiscount = Number(coupon.max_discount_amount) || calculated;
          verifiedDiscount = Math.min(calculated, maxDiscount);
        } else {
          verifiedDiscount = Number(coupon.value) || 0;
        }
        appliedCouponCode = coupon.code;
      }
    }
  }

  // 4. Recalculate Shipping Fee
  let verifiedShipping = 0;
  if (verifiedSubtotal < 500 && verifiedOrderItems.length > 0) {
    const pinData = await ServerDB.getPincode(address.pincode);
    if (pinData) {
      if (pinData.is_serviceable === false) {
        throw new Error(`Delivery is not available to pincode ${address.pincode}.`);
      }
      verifiedShipping = Number(pinData.delivery_charge) || 40;
    } else {
      verifiedShipping = 40; // Default flat delivery charge
    }
  }

  // 5. Recalculate Loyalty Points
  const maxUsablePoints = Math.max(0, verifiedSubtotal - verifiedDiscount);
  const verifiedPointsDiscount = Math.min(Math.max(0, parseInt(redeemedPoints, 10) || 0), maxUsablePoints);

  // 6. Authoritative Final Total
  const verifiedTotal = Math.max(
    1, // At least 1 INR for UPI payment gateways
    Math.round(verifiedSubtotal - verifiedDiscount - verifiedPointsDiscount + verifiedShipping)
  );

  const pointsEarned = Math.floor(verifiedTotal / 100);

  return {
    verifiedSubtotal,
    verifiedDiscount,
    appliedCouponCode,
    verifiedShipping,
    verifiedPointsDiscount,
    pointsEarned,
    verifiedTotal,
    verifiedOrderItems,
    customer: {
      name: customer.full_name.trim(),
      phone: customer.phone.trim(),
      email: customer.email?.trim() || ''
    },
    address: {
      full_name: address.full_name || customer.full_name,
      phone: address.phone || customer.phone,
      address_line1: address.address_line1.trim(),
      address_line2: address.address_line2?.trim() || '',
      city: address.city?.trim() || 'Indore',
      state: address.state?.trim() || 'Madhya Pradesh',
      pincode: address.pincode.trim()
    },
    userId: userId || null,
    notes: notes?.trim() || ''
  };
}
