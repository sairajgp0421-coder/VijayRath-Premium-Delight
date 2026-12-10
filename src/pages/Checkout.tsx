import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { DB } from '../services/db';
import { Address } from '../types';
import { 
  ShieldCheck, ArrowLeft, ArrowRight, QrCode, Lock, Smartphone, CreditCard, 
  CheckCircle2, MapPin, User, Edit3, Truck 
} from 'lucide-react';
import { UpiQrPaymentModal } from '../components/payment/UpiQrPaymentModal';
import { UpiIntentSelector, PaymentSelection } from '../components/payment/UpiIntentSelector';
import { loadRazorpayCheckout } from '../utils/razorpayLoader';
import { PaymentAPI, CreateQrResponse } from '../services/paymentApi';

export const Checkout: React.FC = () => {
  const { 
    items, cartSubtotal, shippingFee, cartTotal, appliedCoupon, discountAmount, 
    clearCart 
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Two-Step Checkout Stepper State (Step 1: Delivery Details, Step 2: Payment Gateway)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentSelection, setPaymentSelection] = useState<PaymentSelection>({
    category: null,
    upiApp: null
  });
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address_line1: '',
    address_line2: '',
    city: 'Gandhinagar',
    state: 'Gujarat',
    pincode: '382421',
    payment_method: 'UPI QR Code',
    notes: ''
  });

  const [placingOrder, setPlacingOrder] = useState(false);
  const [pincodeCheck, setPincodeCheck] = useState<{ available: boolean; message: string } | null>(null);
  const [activePaymentData, setActivePaymentData] = useState<CreateQrResponse | null>(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  useEffect(() => {
    async function load() {
      if (user?.id) {
        const addrs = await DB.getAddresses(user.id);
        setAddresses(addrs);
        if (addrs.length > 0) {
          const def = addrs.find(a => a.is_default) || addrs[0];
          setSelectedAddressId(def.id);
          setFormData(prev => ({
            ...prev,
            full_name: def.full_name,
            phone: def.phone,
            address_line1: def.address_line1,
            address_line2: def.address_line2 || '',
            city: def.city,
            state: def.state,
            pincode: def.pincode
          }));
        }
      }

      // Initial automatic pincode validation for store area
      const initialPin = formData.pincode || '382421';
      DB.checkDeliveryPincode(initialPin).then(res => {
        setPincodeCheck(res);
        if (res.available && res.info) {
          setFormData(prev => ({
            ...prev,
            city: prev.city || res.info!.city,
            state: prev.state || res.info!.state
          }));
        }
      });
    }
    load();
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-12 px-4 text-center space-y-3 font-sans">
        <h1 className="text-lg font-bold text-stone-900">Your Cart is Empty</h1>
        <p className="text-xs text-stone-500">Please add items to your cart before proceeding to checkout.</p>
        <button type="button" onClick={() => navigate('/products')} className="vr-btn-primary text-xs">
          Browse Catalog
        </button>
      </div>
    );
  }

  // Live pincode availability check
  const handlePincodeChange = async (pin: string) => {
    setFormData(prev => ({ ...prev, pincode: pin }));
    if (pin.length === 6) {
      const res = await DB.checkDeliveryPincode(pin);
      setPincodeCheck(res);
      if (res.available && res.info) {
        setFormData(prev => ({
          ...prev,
          city: res.info!.city,
          state: res.info!.state
        }));
      }
    } else {
      setPincodeCheck(null);
    }
  };

  // STEP 1 VALIDATION & ADVANCE TO PAYMENT GATEWAY (STEP 2)
  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!formData.full_name.trim()) {
      errors.full_name = 'Full name is required';
    }

    const cleanPhone = formData.phone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      errors.phone = 'Valid 10-digit Indian mobile number is required';
    }

    if (!formData.address_line1.trim()) {
      errors.address_line1 = 'House / Flat / Building / Street address is required';
    }

    if (!formData.city.trim()) {
      errors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      errors.state = 'State is required';
    }

    if (!formData.pincode.trim() || formData.pincode.trim().length !== 6) {
      errors.pincode = 'Valid 6-digit PIN code required';
    }

    if (Object.keys(errors).length > 0) {
      setStepErrors(errors);
      return;
    }

    // Enforce Delivery Pincode Serviceability Check
    const pinCheck = await DB.checkDeliveryPincode(formData.pincode);
    if (!pinCheck.available) {
      setStepErrors({ pincode: pinCheck.message });
      return;
    }

    setStepErrors({});
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.email || !formData.phone || !formData.address_line1 || !formData.pincode) {
      alert('Please fill in all required customer and address fields.');
      return;
    }

    // 1. Enforce Delivery Pincode Serviceability Check
    const pinCheck = await DB.checkDeliveryPincode(formData.pincode);
    if (!pinCheck.available) {
      alert(pinCheck.message || `Delivery is currently not available to pincode ${formData.pincode}.`);
      return;
    }

    // 2. Enforce Explicit Payment Method Selection
    if (!paymentSelection || !paymentSelection.category) {
      alert('Please select a payment method (Online Payment, UPI QR, or Cash on Delivery) to proceed.');
      return;
    }

    if (paymentSelection.category === 'ONLINE' && !paymentSelection.upiApp) {
      alert('Please select your preferred UPI app (Google Pay, PhonePe, Paytm, or Other) to proceed.');
      return;
    }

    setPlacingOrder(true);
    try {
      const selectedAddr: Address = {
        id: selectedAddressId || 'addr-' + Date.now(),
        full_name: formData.full_name,
        phone: formData.phone,
        address_line1: formData.address_line1,
        address_line2: formData.address_line2,
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode
      };

      // 2. Server-side / Database-backed recalculation of all prices and stocks
      const freshProducts = await DB.getProducts();
      let verifiedSubtotal = 0;
      const verifiedOrderItems = [];

      for (const item of items) {
        const prod = freshProducts.find(p => p.id === item.product.id);
        if (!prod || !prod.is_available || prod.is_deleted) {
          throw new Error(`Product "${item.product.name}" is currently out of stock or unavailable.`);
        }

        const variant = prod.variants?.find(v => v.id === item.variant.id) || prod.variants?.[0];
        if (!variant) {
          throw new Error(`Selected size/variant for "${item.product.name}" is no longer available.`);
        }

        if (variant.stock !== undefined && item.quantity > variant.stock) {
          throw new Error(`Insufficient stock for "${prod.name} (${variant.weight_label})". Only ${variant.stock} units available.`);
        }

        const unitPrice = variant.discount_price || variant.price || prod.discount_price || prod.price;
        const lineTotal = unitPrice * item.quantity;
        verifiedSubtotal += lineTotal;

        verifiedOrderItems.push({
          product_id: prod.id,
          variant_id: variant.id,
          product_name: prod.name,
          product_image: prod.image_url,
          weight_label: variant.weight_label,
          unit_price: unitPrice,
          quantity: item.quantity,
          total_price: lineTotal
        });
      }

      // 3. Recalculate Coupon Discount Server-side
      let verifiedDiscount = 0;
      if (appliedCoupon) {
        const couponCheck = await DB.validateCoupon(appliedCoupon.code, verifiedSubtotal);
        if (couponCheck.valid) {
          verifiedDiscount = couponCheck.discount;
        }
      }

      // 4. Recalculate Shipping Fee
      const verifiedShipping = verifiedSubtotal >= 500 || verifiedOrderItems.length === 0 
        ? 0 
        : (pinCheck.info?.delivery_charge ?? 40);


      // 5. Recalculate Total
      const verifiedTotal = Math.max(0, verifiedSubtotal - verifiedDiscount + verifiedShipping);

      // ----------------------------------------------------
      // OPTION 1: RAZORPAY UPI INTENT / CARDS / NETBANKING
      // ----------------------------------------------------
      if (paymentSelection.category === 'ONLINE') {
        const orderPayload = {
          customer: {
            full_name: formData.full_name,
            phone: formData.phone,
            email: formData.email
          },
          address: {
            full_name: selectedAddr.full_name,
            phone: selectedAddr.phone,
            address_line1: selectedAddr.address_line1,
            address_line2: selectedAddr.address_line2,
            city: selectedAddr.city,
            state: selectedAddr.state,
            pincode: selectedAddr.pincode
          },
          items: items.map(item => ({
            product_id: item.product.id,
            variant_id: item.variant.id,
            product_name: item.product.name,
            product_image: item.product.image_url,
            weight_label: item.variant.weight_label,
            unit_price: item.variant.discount_price || item.variant.price || item.product.discount_price || item.product.price,
            quantity: item.quantity
          })),
          couponCode: appliedCoupon?.code,
          redeemedPoints: 0,
          userId: user?.id,
          notes: formData.notes,
          existingOrderId: activePaymentData?.order_id
        };

        const rzpOrder = await PaymentAPI.createRazorpayOrder(orderPayload);
        const scriptLoaded = await loadRazorpayCheckout();

        if (scriptLoaded && window.Razorpay) {
          const preferredApp = paymentSelection.upiApp || 'google_pay';
          const options: any = {
            key: rzpOrder.key_id || (import.meta as any).env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
            amount: rzpOrder.amount_in_paise,
            currency: 'INR',
            name: 'VIJAYRATH PREMIUM DELITE',
            description: `Order #${rzpOrder.order_number}`,
            image: '/logo-transparent.png',
            order_id: rzpOrder.razorpay_order_id,
            prefill: {
              name: formData.full_name,
              contact: formData.phone,
              email: formData.email,
              method: 'upi'
            },
            notes: {
              preferred_upi_app: preferredApp,
              source: 'VijayRath Web UPI Intent'
            },
            theme: {
              color: '#8C3B1B'
            },
            modal: {
              ondismiss: () => {
                setPlacingOrder(false);
                console.log('Razorpay modal closed by user');
              }
            },
            config: {
              display: {
                blocks: {
                  upi: {
                    name: 'Instant UPI (Google Pay, PhonePe, Paytm)',
                    instruments: [{
                      method: 'upi',
                      apps: preferredApp !== 'other' ? [preferredApp] : ['google_pay', 'phonepe', 'paytm']
                    }]
                  },
                  other: {
                    name: 'Cards / Net Banking / Wallets',
                    instruments: [{ method: 'card' }, { method: 'netbanking' }, { method: 'wallet' }]
                  }
                },
                sequence: ['block.upi', 'block.other'],
                preferences: { show_default_blocks: true }
              }
            },
            handler: async (response: any) => {
              setVerifyingPayment(true);
              try {
                // Authoritative server-side HMAC-SHA256 signature verification
                const verifyRes = await PaymentAPI.verifyPaymentSignature({
                  orderId: rzpOrder.order_id,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature
                });

                if (verifyRes.verified) {
                  clearCart();
                  navigate(`/order-confirmation/${rzpOrder.order_id}`);
                } else {
                  alert('Payment verification could not be confirmed. Please check your bank status.');
                }
              } catch (verifyErr: any) {
                console.error('Payment verification error:', verifyErr);
                alert(verifyErr.message || 'Signature verification failed.');
              } finally {
                setVerifyingPayment(false);
                setPlacingOrder(false);
              }
            }
          };

          const rzpInstance = new window.Razorpay(options);
          rzpInstance.on('payment.failed', (resp: any) => {
            console.warn('Payment failed callback:', resp.error);
            alert(`Payment Unsuccessful: ${resp.error?.description || 'Declined by bank'}`);
            setPlacingOrder(false);
          });
          rzpInstance.open();
          return;
        } else {
          // If simulation mode or offline without CDN, complete through safe test verification
          if (rzpOrder.is_simulated) {
            setVerifyingPayment(true);
            const simVerify = await PaymentAPI.verifyPaymentSignature({
              orderId: rzpOrder.order_id,
              razorpayOrderId: rzpOrder.razorpay_order_id,
              razorpayPaymentId: `sim_pay_${Date.now()}`,
              razorpaySignature: 'sim_test_signature'
            });
            setVerifyingPayment(false);
            if (simVerify.verified) {
              clearCart();
              navigate(`/order-confirmation/${rzpOrder.order_id}`);
              return;
            }
          }
          throw new Error('Could not load Razorpay secure checkout. Please check internet connection.');
        }
      }

      // ----------------------------------------------------
      // OPTION 2: DYNAMIC UPI QR CODE PAYMENT
      // ----------------------------------------------------
      if (paymentSelection.category === 'UPI_QR') {
        const qrPayload = {
          customer: {
            full_name: formData.full_name,
            phone: formData.phone,
            email: formData.email
          },
          address: {
            full_name: selectedAddr.full_name,
            phone: selectedAddr.phone,
            address_line1: selectedAddr.address_line1,
            address_line2: selectedAddr.address_line2,
            city: selectedAddr.city,
            state: selectedAddr.state,
            pincode: selectedAddr.pincode
          },
          items: items.map(item => ({
            product_id: item.product.id,
            variant_id: item.variant.id,
            product_name: item.product.name,
            product_image: item.product.image_url,
            weight_label: item.variant.weight_label,
            unit_price: item.variant.discount_price || item.variant.price || item.product.discount_price || item.product.price,
            quantity: item.quantity
          })),
          couponCode: appliedCoupon?.code,
          redeemedPoints: 0,
          userId: user?.id,
          notes: formData.notes,
          existingOrderId: activePaymentData?.order_id
        };

        const paymentRes = await PaymentAPI.createPaymentQr(qrPayload);
        setActivePaymentData(paymentRes);
        setIsQrModalOpen(true);
        return;
      }

      // ----------------------------------------------------
      // OPTION 3: CASH ON DELIVERY (COD)
      // ----------------------------------------------------
      const newOrder = await DB.createOrder({
        user_id: user?.id,
        customer_name: formData.full_name,
        customer_email: formData.email,
        customer_phone: formData.phone,
        shipping_address: selectedAddr,
        subtotal: verifiedSubtotal,
        coupon_code: verifiedDiscount > 0 ? appliedCoupon?.code : undefined,
        discount_amount: verifiedDiscount,
        reward_points_redeemed: 0,
        reward_points_earned: 0,
        shipping_fee: verifiedShipping,
        tax_amount: 0,
        total_amount: verifiedTotal,
        status: 'ORDER_PLACED',
        payment_method: 'Cash on Delivery',
        payment_status: 'PENDING',
        notes: formData.notes,
        items: verifiedOrderItems
      });

      clearCart();
      navigate(`/order-confirmation/${newOrder.id}`);
    } catch (err: any) {
      console.error('Order creation error:', err);
      alert(err.message || 'Failed to place order. Please try again.');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleUpiPaymentSuccess = (orderId: string) => {
    clearCart();
    setIsQrModalOpen(false);
    navigate(`/order-confirmation/${orderId}`);
  };

  const handleUpiRetry = async () => {
    if (!activePaymentData) return;
    setPlacingOrder(true);
    try {
      const qrPayload = {
        customer: {
          full_name: formData.full_name,
          phone: formData.phone,
          email: formData.email
        },
        address: {
          full_name: formData.full_name,
          phone: formData.phone,
          address_line1: formData.address_line1,
          address_line2: formData.address_line2,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode
        },
        items: items.map(item => ({
          product_id: item.product.id,
          variant_id: item.variant.id,
          product_name: item.product.name,
          product_image: item.product.image_url,
          weight_label: item.variant.weight_label,
          unit_price: item.variant.discount_price || item.variant.price || item.product.discount_price || item.product.price,
          quantity: item.quantity
        })),
        couponCode: appliedCoupon?.code,
        redeemedPoints: 0,
        userId: user?.id,
        notes: formData.notes,
        existingOrderId: activePaymentData.order_id
      };
      const refreshed = await PaymentAPI.createPaymentQr(qrPayload);
      setActivePaymentData(refreshed);
    } catch (err: any) {
      alert(err.message || 'Failed to regenerate fresh UPI QR code.');
    } finally {
      setPlacingOrder(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        
        {/* Top Navigation */}
        <div className="flex items-center justify-between">
          {currentStep === 1 ? (
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-3 py-1.5 rounded-lg border border-stone-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Cart</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-3 py-1.5 rounded-lg border border-stone-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Delivery Details</span>
            </button>
          )}

          {/* Secure Trust Badge */}
          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 bg-white border border-stone-200 px-2.5 py-1 rounded-full shadow-2xs">
            <Lock className="w-3 h-3 text-emerald-600" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
        </div>

        {/* 2-Step Stepper Progress Bar */}
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between max-w-xl mx-auto">
            {/* Step 1 Pill */}
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                currentStep === 1 
                  ? 'bg-[#8C3B1B] text-white shadow-sm ring-4 ring-amber-100' 
                  : 'bg-emerald-600 text-white'
              }`}>
                {currentStep === 2 ? <CheckCircle2 className="w-4 h-4" /> : '1'}
              </div>
              <div>
                <p className={`text-xs font-bold ${currentStep === 1 ? 'text-[#8C3B1B]' : 'text-stone-800'}`}>
                  1. Delivery Details
                </p>
                <p className="text-[10px] text-stone-400">
                  {currentStep === 2 ? 'Completed (Click to Edit)' : 'Customer & Address'}
                </p>
              </div>
            </button>

            <div className={`h-0.5 flex-1 mx-4 transition-colors ${
              currentStep === 2 ? 'bg-emerald-500' : 'bg-stone-200'
            }`} />

            {/* Step 2 Pill */}
            <div className="flex items-center gap-2.5 text-left">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition ${
                currentStep === 2 
                  ? 'bg-[#8C3B1B] text-white shadow-sm ring-4 ring-amber-100' 
                  : 'bg-stone-200 text-stone-500'
              }`}>
                2
              </div>
              <div>
                <p className={`text-xs font-bold ${currentStep === 2 ? 'text-[#8C3B1B]' : 'text-stone-400'}`}>
                  2. Payment Gateway
                </p>
                <p className="text-[10px] text-stone-400">
                  {currentStep === 2 ? 'UPI / QR / COD' : 'Pending'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* STEP 1: DELIVERY DETAILS PAGE */}
        {currentStep === 1 && (
          <form onSubmit={handleProceedToPayment} className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
            <div className="lg:col-span-8 space-y-4">
              
              {/* Customer Information Card */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-stone-200 pb-3">
                  <User className="w-4 h-4 text-[#8C3B1B]" />
                  <h2 className="font-extrabold text-stone-900 text-sm">
                    Customer Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-stone-700 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ramesh Patel"
                      value={formData.full_name}
                      onChange={(e) => {
                        setFormData({ ...formData, full_name: e.target.value });
                        if (stepErrors.full_name) setStepErrors({ ...stepErrors, full_name: '' });
                      }}
                      className={`w-full p-2.5 border rounded-lg bg-stone-50 text-stone-900 font-medium ${
                        stepErrors.full_name ? 'border-red-500 ring-1 ring-red-200' : 'border-stone-300'
                      }`}
                    />
                    {stepErrors.full_name && (
                      <p className="text-[10px] text-red-600 font-bold mt-1">{stepErrors.full_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-stone-700 block mb-1">Mobile Number (10 Digits) *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-stone-400 font-bold text-xs">+91</span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        placeholder="9876543210"
                        value={formData.phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, '');
                          setFormData({ ...formData, phone: val });
                          if (stepErrors.phone) setStepErrors({ ...stepErrors, phone: '' });
                        }}
                        className={`w-full p-2.5 pl-11 border rounded-lg bg-stone-50 text-stone-900 font-mono font-bold ${
                          stepErrors.phone ? 'border-red-500 ring-1 ring-red-200' : 'border-stone-300'
                        }`}
                      />
                    </div>
                    {stepErrors.phone && (
                      <p className="text-[10px] text-red-600 font-bold mt-1">{stepErrors.phone}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-stone-700 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full p-2.5 border border-stone-300 rounded-lg bg-stone-50 text-stone-900"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Address Card */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-2 border-b border-stone-200 pb-3">
                  <MapPin className="w-4 h-4 text-[#8C3B1B]" />
                  <h2 className="font-extrabold text-stone-900 text-sm">
                    Delivery Address
                  </h2>
                </div>

                {addresses.length > 0 && (
                  <div className="mb-3">
                    <label className="font-bold text-stone-700 block mb-1.5 text-xs">Choose from Saved Addresses</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {addresses.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setSelectedAddressId(addr.id);
                            setFormData(prev => ({
                              ...prev,
                              full_name: addr.full_name,
                              phone: addr.phone,
                              address_line1: addr.address_line1,
                              address_line2: addr.address_line2 || '',
                              city: addr.city,
                              state: addr.state,
                              pincode: addr.pincode
                            }));
                            handlePincodeChange(addr.pincode);
                          }}
                          className={`text-left p-3 rounded-xl border transition ${
                            selectedAddressId === addr.id
                              ? 'border-[#8C3B1B] bg-amber-50/70 ring-1 ring-[#8C3B1B]'
                              : 'border-stone-200 hover:border-stone-300 bg-stone-50/50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-0.5">
                            <span className="font-bold text-stone-900 text-xs">{addr.address_type || 'Saved Address'}</span>
                            {addr.is_default && (
                              <span className="text-[10px] bg-stone-200 text-stone-700 px-1.5 py-0.5 rounded font-semibold">Default</span>
                            )}
                          </div>
                          <p className="text-stone-700 text-xs truncate">{addr.address_line1}</p>
                          <p className="text-stone-500 text-[10px]">{addr.city}, {addr.pincode}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="sm:col-span-2">
                    <label className="font-bold text-stone-700 block mb-1">
                      House / Flat / Building No. &amp; Street *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Flat 302, Shaligram Lakeview, Khoraj Road"
                      value={formData.address_line1}
                      onChange={(e) => {
                        setFormData({ ...formData, address_line1: e.target.value });
                        if (stepErrors.address_line1) setStepErrors({ ...stepErrors, address_line1: '' });
                      }}
                      className={`w-full p-2.5 border rounded-lg bg-stone-50 text-stone-900 ${
                        stepErrors.address_line1 ? 'border-red-500 ring-1 ring-red-200' : 'border-stone-300'
                      }`}
                    />
                    {stepErrors.address_line1 && (
                      <p className="text-[10px] text-red-600 font-bold mt-1">{stepErrors.address_line1}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-stone-700 block mb-1">
                      Street / Area / Locality / Landmark (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near Vaishnavi Garden View / Adalaj Crossroads"
                      value={formData.address_line2}
                      onChange={(e) => setFormData({ ...formData, address_line2: e.target.value })}
                      className="w-full p-2.5 border border-stone-300 rounded-lg bg-stone-50 text-stone-900"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-stone-700 block mb-1">Pincode (6 Digits) *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="382421"
                      value={formData.pincode}
                      onChange={(e) => {
                        handlePincodeChange(e.target.value);
                        if (stepErrors.pincode) setStepErrors({ ...stepErrors, pincode: '' });
                      }}
                      className={`w-full p-2.5 border rounded-lg bg-stone-50 text-stone-900 font-mono font-bold ${
                        stepErrors.pincode ? 'border-red-500 ring-1 ring-red-200' : 'border-stone-300'
                      }`}
                    />
                    {stepErrors.pincode && (
                      <p className="text-[10px] text-red-600 font-bold mt-1">{stepErrors.pincode}</p>
                    )}

                    {pincodeCheck && (
                      <div className={`text-[11px] mt-2 p-2.5 rounded-lg border font-medium ${
                        pincodeCheck.available ? 'bg-emerald-50 text-emerald-900 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        <p className="font-bold">{pincodeCheck.message}</p>
                        {pincodeCheck.available && (
                          <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">
                            🛵 Direct Delivery by VijayRath Team within 2-3 hours
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-stone-700 block mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => {
                        setFormData({ ...formData, city: e.target.value });
                        if (stepErrors.city) setStepErrors({ ...stepErrors, city: '' });
                      }}
                      className={`w-full p-2.5 border rounded-lg bg-stone-50 text-stone-900 ${
                        stepErrors.city ? 'border-red-500 ring-1 ring-red-200' : 'border-stone-300'
                      }`}
                    />
                    {stepErrors.city && (
                      <p className="text-[10px] text-red-600 font-bold mt-1">{stepErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-stone-700 block mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={formData.state}
                      onChange={(e) => {
                        setFormData({ ...formData, state: e.target.value });
                        if (stepErrors.state) setStepErrors({ ...stepErrors, state: '' });
                      }}
                      className={`w-full p-2.5 border rounded-lg bg-stone-50 text-stone-900 ${
                        stepErrors.state ? 'border-red-500 ring-1 ring-red-200' : 'border-stone-300'
                      }`}
                    />
                    {stepErrors.state && (
                      <p className="text-[10px] text-red-600 font-bold mt-1">{stepErrors.state}</p>
                    )}
                  </div>

                  <div>
                    <label className="font-bold text-stone-700 block mb-1">Delivery / Packaging Note (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Call before delivery / Gift packaging"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full p-2.5 border border-stone-300 rounded-lg bg-stone-50 text-stone-900"
                    />
                  </div>
                </div>
              </div>

              {/* NEXT BUTTON (PROCEED TO PAYMENT) */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="vr-btn-primary w-full py-4 text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all rounded-xl"
                >
                  <span>Next: Proceed to Payment</span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </button>
                <p className="text-center text-[11px] text-stone-400 mt-2">
                  🔒 Step 1 of 2 • Payment options will be selected in the next step
                </p>
              </div>

            </div>

            {/* Step 1 Right Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 space-y-3 shadow-sm">
                <h2 className="font-bold text-stone-900 text-xs sm:text-sm border-b border-stone-200 pb-2">
                  Order Summary ({items.length} Items)
                </h2>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1 border-b border-stone-100 pb-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <img src={item.product.image_url} alt="" className="w-8 h-8 rounded-lg object-cover border border-stone-200" />
                        <div className="truncate">
                          <p className="font-bold text-stone-800 text-[11px] truncate">{item.product.name}</p>
                          <p className="text-stone-400 text-[10px]">{item.variant.weight_label} x {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-bold text-stone-900 shrink-0 text-xs">
                        ₹{(item.variant.discount_price || item.variant.price) * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 text-xs text-stone-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold text-stone-900">₹{cartSubtotal}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Coupon ({appliedCoupon?.code}):</span>
                      <span className="font-mono">-₹{discountAmount}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Delivery Charge:</span>
                    <span className="font-bold text-stone-900">
                      {shippingFee === 0 ? <span className="text-green-600">FREE</span> : `₹${shippingFee}`}
                    </span>
                  </div>

                  <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-black text-stone-900">
                    <span>Total Amount:</span>
                    <span className="text-[#8C3B1B]">₹{cartTotal}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="vr-btn-primary w-full py-3 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 rounded-lg"
                  >
                    <span>Proceed to Next Step</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-1 text-[10px] text-stone-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B1B]" />
                  <span>Fresh &amp; Hygienic Delivery by VijayRath Team</span>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* STEP 2: PAYMENT GATEWAY PAGE */}
        {currentStep === 2 && (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
            <div className="lg:col-span-8 space-y-4">
              
              {/* Confirmed Delivery Address Summary Card with Edit Button */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-stone-900">
                      Delivering To:
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs font-bold text-[#8C3B1B] hover:underline flex items-center gap-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Change Address</span>
                  </button>
                </div>

                <div className="text-xs text-stone-700 space-y-0.5">
                  <p className="font-bold text-stone-900 text-sm">
                    {formData.full_name} <span className="font-normal text-stone-500">({formData.phone})</span>
                  </p>
                  <p>{formData.address_line1} {formData.address_line2 && `• ${formData.address_line2}`}</p>
                  <p className="text-stone-500">{formData.city}, {formData.state} - <span className="font-mono font-bold text-stone-800">{formData.pincode}</span></p>
                  <p className="text-[11px] text-emerald-700 font-semibold pt-1">
                    🛵 VijayRath Express Delivery (within 2-3 hours)
                  </p>
                </div>
              </div>

              {/* Payment Gateway Method Selector */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div>
                    <h2 className="font-extrabold text-stone-900 text-sm">
                      Select Payment Method
                    </h2>
                    <p className="text-[11px] text-stone-500">
                      100% Secure &amp; 256-bit SSL Encrypted • Instant UPI &amp; Cash on Delivery
                    </p>
                  </div>
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full border border-emerald-300 flex items-center gap-1 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Razorpay Test Mode
                  </span>
                </div>

                <UpiIntentSelector
                  value={paymentSelection}
                  onChange={setPaymentSelection}
                  payableAmount={cartTotal}
                />
              </div>
            </div>

            {/* Step 2 Right Summary & PAY NOW Button */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 space-y-3 shadow-sm">
                <h2 className="font-bold text-stone-900 text-xs sm:text-sm border-b border-stone-200 pb-2">
                  Order Summary ({items.length} Items)
                </h2>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1 border-b border-stone-100 pb-2">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 truncate">
                        <img src={item.product.image_url} alt="" className="w-7 h-7 rounded object-cover" />
                        <div className="truncate">
                          <p className="font-bold text-stone-800 text-[11px] truncate">{item.product.name}</p>
                          <p className="text-stone-400 text-[10px]">{item.variant.weight_label} x {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-bold text-stone-900 shrink-0 text-xs">
                        ₹{(item.variant.discount_price || item.variant.price) * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 text-xs text-stone-600">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold text-stone-900">₹{cartSubtotal}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Coupon Discount ({appliedCoupon?.code}):</span>
                      <span className="font-mono">-₹{discountAmount}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Delivery Charge:</span>
                    <span className="font-bold text-stone-900">
                      {shippingFee === 0 ? <span className="text-green-600">FREE</span> : `₹${shippingFee}`}
                    </span>
                  </div>

                  <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-black text-stone-900">
                    <span>Total Amount:</span>
                    <span className="text-[#8C3B1B]">₹{cartTotal}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    type="submit"
                    disabled={placingOrder || verifyingPayment}
                    className="vr-btn-primary w-full text-xs py-3.5 font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all disabled:opacity-50 rounded-xl"
                  >
                    {verifyingPayment ? (
                      <>
                        <Lock className="w-4 h-4 animate-spin text-amber-300" />
                        <span>Verifying Cryptographic Signature...</span>
                      </>
                    ) : placingOrder ? (
                      <span>Securing Gateway Handoff...</span>
                    ) : !paymentSelection?.category ? (
                      <span>Select Payment Method to Proceed • ₹{cartTotal}</span>
                    ) : paymentSelection.category === 'ONLINE' ? (
                      <>
                        <Smartphone className="w-4 h-4 text-amber-300" />
                        <span>
                          {paymentSelection.upiApp === 'google_pay' && `Pay ₹${cartTotal} via Google Pay`}
                          {paymentSelection.upiApp === 'phonepe' && `Pay ₹${cartTotal} via PhonePe`}
                          {paymentSelection.upiApp === 'paytm' && `Pay ₹${cartTotal} via Paytm`}
                          {paymentSelection.upiApp === 'other' && `Pay ₹${cartTotal} Online / Cards`}
                          {!paymentSelection.upiApp && `Select UPI App to Pay • ₹${cartTotal}`}
                        </span>
                      </>
                    ) : paymentSelection.category === 'UPI_QR' ? (
                      <>
                        <QrCode className="w-4 h-4 text-amber-300" />
                        <span>Pay with UPI QR • ₹{cartTotal}</span>
                      </>
                    ) : (
                      <span>Confirm COD Order • ₹{cartTotal}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="w-full text-center text-xs font-bold text-stone-500 hover:text-stone-800 pt-1"
                  >
                    ← Edit Delivery Address
                  </button>
                </div>

                <div className="flex items-center justify-center gap-1 text-[10px] text-stone-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B1B]" />
                  <span>Official VijayRath Protection Guarantee</span>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Dynamic UPI QR Code Payment Modal */}
        {isQrModalOpen && activePaymentData && (
          <UpiQrPaymentModal
            paymentData={activePaymentData}
            onPaymentSuccess={handleUpiPaymentSuccess}
            onRetry={handleUpiRetry}
            onClose={() => setIsQrModalOpen(false)}
          />
        )}
      </div>
    </div>
  );
};
