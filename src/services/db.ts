import { isFirebaseConfigured } from '../lib/firebase';
import { FirebaseDatabaseService } from './firebaseDb';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_PINCODES,
  INITIAL_FAQS
} from './mockData';
import {
  Category,
  Product,
  Order,
  OrderStatus,
  Coupon,
  DeliveryPincode,
  ProductReview,
  SupportTicket,
  FAQItem,
  Address,
  BusinessSettings,
  UserProfile,
  DashboardStats,
  NotificationItem,
  AuditLogEntry,
  InventoryLog,
  ReviewStatus,
  SupportStatus,
  PaymentRecord,
  PaymentStatus,
  PaymentProvider
} from '../types';

const STORAGE_KEYS = {
  PRODUCTS: 'vr_local_products',
  CATEGORIES: 'vr_local_categories',
  ORDERS: 'vr_local_orders',
  PAYMENTS: 'vr_local_payments',
  COUPONS: 'vr_local_coupons',
  PINCODES: 'vr_local_pincodes',
  FAQS: 'vr_local_faqs',
  SETTINGS: 'vr_local_settings',
  NOTIFICATIONS: 'vr_local_notifications',
  AUDIT: 'vr_local_audit',
  ADDRESSES: 'vr_local_addresses',
  REVIEWS: 'vr_local_reviews',
  SUPPORT: 'vr_local_support'
};

function getLocalData<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setLocalData<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

// Distance helper using Haversine formula
function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Number(distance.toFixed(2));
}

// Fallback configuration settings
const INITIAL_BUSINESS_SETTINGS: BusinessSettings = {
  shop_name: 'VIJAYRATH PREMIUM DELIGHT',
  shop_tagline: 'Authentic Indian Namkeen & Bakery Since 1996',
  logo_url: '/logo-transparent.png',
  phone: '+91 63551 41378',
  email: 'care@vijayrathfood.com',
  address: 'Shop No. 1, Opp. Vaishnavi Garden View, Shaligram Lake View, Khoraj, Gandhinagar, Gujarat',
  business_hours: 'Mon - Sun: 9:00 AM - 10:00 PM',
  customer_care_phone: '+91 63551 41378',
  customer_care_email: 'support@vijayrathfood.com',
  support_info: 'Contact our dedicated support desk for order updates or corporate inquiries.',
  facebook_url: 'https://facebook.com/vijayrathdelight',
  instagram_url: 'https://instagram.com/vijayrathdelight',
  whatsapp_number: '+916355141378',
  fssai_number: '10722026001294',
  gst_number: '24AABCV1234F1Z5',
  meta_title: 'Vijayrath Premium Delight - Namkeen & Bakery',
  meta_description: 'Order fresh Ratlami Sev, Bikaneri Bhujia, Butter Cookies, and Bakery delights online with direct express delivery.',
  shop_latitude: 23.1610,
  shop_longitude: 72.5830,
  max_service_radius_km: 3.0,
  free_delivery_radius_km: 2.0,
  min_order_free_delivery: 250.0,
  charge_per_km: 10.0,
  distance_rounding_method: 'EXACT',
  min_delivery_charge: 30.0,
  reward_points_earn_rate: 1,
  reward_point_value: 1
};

// ==========================================
// DATABASE SERVICE (FIREBASE FIRESTORE + LOCAL CACHE)
// ==========================================
class DatabaseService {
  // ----------------------------------------
  // 1. AUDIT LOGGING
  // ----------------------------------------
  static async logAudit(
    userName: string,
    action: string,
    targetEntity: AuditLogEntry['target_entity'],
    targetId?: string,
    prevValue?: any,
    newValue?: any,
    metadata?: any
  ): Promise<void> {
    if (isFirebaseConfigured) {
      await FirebaseDatabaseService.logAudit(userName, action, targetEntity, targetId, prevValue, newValue, metadata);
      return;
    }
    const local = getLocalData<AuditLogEntry[]>(STORAGE_KEYS.AUDIT, []);
    local.unshift({
      id: `audit-${Date.now()}`,
      user_name: userName,
      action,
      target_entity: targetEntity,
      target_id: targetId,
      previous_value: prevValue,
      new_value: newValue,
      metadata,
      timestamp: new Date().toISOString()
    });
    setLocalData(STORAGE_KEYS.AUDIT, local);
  }

  static async getAuditLogs(): Promise<AuditLogEntry[]> {
    if (isFirebaseConfigured) {
      const fbLogs = await FirebaseDatabaseService.getAuditLogs();
      if (fbLogs && fbLogs.length > 0) return fbLogs;
    }
    return getLocalData<AuditLogEntry[]>(STORAGE_KEYS.AUDIT, []);
  }

  // ----------------------------------------
  // 2. NOTIFICATIONS
  // ----------------------------------------
  static async createNotification(
    recipientType: 'ADMIN' | 'CUSTOMER',
    title: string,
    message: string,
    type: 'ORDER' | 'INVENTORY' | 'SUPPORT' | 'REVIEW' | 'CUSTOMER',
    link?: string,
    userId?: string
  ): Promise<void> {
    if (isFirebaseConfigured) {
      await FirebaseDatabaseService.createNotification(recipientType, title, message, type, link, userId);
      return;
    }
    const local = getLocalData<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    local.unshift({
      id: `notif-${Date.now()}`,
      recipient_type: recipientType,
      user_id: userId,
      title,
      message,
      type,
      link,
      is_read: false,
      created_at: new Date().toISOString()
    });
    setLocalData(STORAGE_KEYS.NOTIFICATIONS, local);
  }

  static async getNotifications(recipientType: 'ADMIN' | 'CUSTOMER', userId?: string): Promise<NotificationItem[]> {
    if (isFirebaseConfigured) {
      const list = await FirebaseDatabaseService.getNotifications(recipientType, userId);
      if (list && list.length > 0) return list;
    }
    const local = getLocalData<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    return local.filter(n => n.recipient_type === recipientType && (!userId || n.user_id === userId));
  }

  static async markNotificationRead(id: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.markNotificationRead(id);
    }
    const local = getLocalData<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    const item = local.find(n => n.id === id);
    if (item) {
      item.is_read = true;
      setLocalData(STORAGE_KEYS.NOTIFICATIONS, local);
      return true;
    }
    return false;
  }

  // ----------------------------------------
  // 3. PRODUCTS & INVENTORY
  // ----------------------------------------
  static async getProducts(categoryId?: string): Promise<Product[]> {
    if (isFirebaseConfigured) {
      try {
        const fbProducts = await FirebaseDatabaseService.getProducts();
        if (fbProducts && fbProducts.length > 0) {
          if (categoryId) {
            return fbProducts.filter(
              p => !p.is_deleted && (p.category_id === categoryId || p.category_name?.toLowerCase() === categoryId.toLowerCase())
            );
          }
          return fbProducts.filter(p => !p.is_deleted);
        }
      } catch (err) {
        console.warn('Firestore fetch products error:', err);
      }
    }

    const localProducts = getLocalData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    if (categoryId) {
      return localProducts.filter(
        p => !p.is_deleted && (p.category_id === categoryId || p.category_name?.toLowerCase() === categoryId.toLowerCase())
      );
    }
    return localProducts.filter(p => !p.is_deleted);
  }

  static async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await this.getProducts();
    return products.find(p => !p.is_deleted && p.slug === slug) || null;
  }

  static async getProductById(id: string): Promise<Product | null> {
    if (isFirebaseConfigured) {
      const prod = await FirebaseDatabaseService.getProductById(id);
      if (prod) return prod;
    }
    const products = await this.getProducts();
    return products.find(p => !p.is_deleted && p.id === id) || null;
  }

  static async saveProduct(productData: Partial<Product>, adminUser: string = 'Store Admin'): Promise<Product> {
    if (isFirebaseConfigured) {
      const saved = await FirebaseDatabaseService.saveProduct(productData);
      await this.logAudit(adminUser, productData.id ? 'PRODUCT_UPDATE' : 'PRODUCT_CREATE', 'Product', saved.id, null, saved);
      return saved;
    }

    const localProducts = getLocalData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const id = productData.id || `prod-${Date.now()}`;
    const fullProduct: Product = {
      id,
      category_id: productData.category_id || 'cat-namkeen',
      category_name: productData.category_name || 'Namkeen',
      name: productData.name || 'New Product',
      slug: productData.slug || (productData.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      sku: productData.sku || `SKU-${Date.now()}`,
      description: productData.description || '',
      price: productData.price || 100,
      discount_price: productData.discount_price,
      stock_quantity: productData.stock_quantity ?? 10,
      is_available: productData.is_available ?? true,
      is_featured: productData.is_featured ?? false,
      is_popular: productData.is_popular ?? false,
      is_new: productData.is_new ?? false,
      is_deleted: false,
      image_url: productData.image_url || '/images/products/ratlami_sev.jpg',
      variants: productData.variants || [],
      ...productData
    } as Product;

    const idx = localProducts.findIndex(p => p.id === id);
    if (idx >= 0) localProducts[idx] = fullProduct;
    else localProducts.unshift(fullProduct);
    setLocalData(STORAGE_KEYS.PRODUCTS, localProducts);
    return fullProduct;
  }

  static async softDeleteProduct(id: string, adminUser: string = 'Store Admin'): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.deleteProduct(id);
      await this.logAudit(adminUser, 'PRODUCT_DELETE', 'Product', id);
      return res;
    }
    const local = getLocalData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const p = local.find(x => x.id === id);
    if (p) {
      p.is_deleted = true;
      setLocalData(STORAGE_KEYS.PRODUCTS, local);
      return true;
    }
    return false;
  }

  static async updateStock(
    productId: string,
    variantId?: string,
    newStock: number = 0,
    reason: string = 'Manual Adjustment',
    changedBy: string = 'Store Admin'
  ): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.updateStock(productId, variantId, newStock, reason, changedBy);
      await this.logAudit(changedBy, 'INVENTORY_STOCK_UPDATE', 'Product', productId, null, { newStock, reason });
      return res;
    }
    const local = getLocalData<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const prod = local.find(p => p.id === productId);
    if (prod) {
      prod.stock_quantity = newStock;
      setLocalData(STORAGE_KEYS.PRODUCTS, local);
      return true;
    }
    return false;
  }

  static async getInventoryLogs(productId?: string): Promise<InventoryLog[]> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.getInventoryLogs(productId);
    }
    return [];
  }

  // ----------------------------------------
  // 4. CATEGORIES
  // ----------------------------------------
  static async getCategories(): Promise<Category[]> {
    if (isFirebaseConfigured) {
      try {
        const fbCats = await FirebaseDatabaseService.getCategories();
        if (fbCats && fbCats.length > 0) return fbCats;
      } catch (err) {
        console.warn('Firestore fetch categories error:', err);
      }
    }
    const localCats = getLocalData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    return localCats.filter(c => !c.is_deleted).sort((a, b) => a.display_order - b.display_order);
  }

  static async saveCategory(catData: Partial<Category>, adminUser: string = 'Store Admin'): Promise<Category> {
    if (isFirebaseConfigured) {
      const saved = await FirebaseDatabaseService.saveCategory(catData);
      await this.logAudit(adminUser, catData.id ? 'CATEGORY_UPDATE' : 'CATEGORY_CREATE', 'Category', saved.id, null, saved);
      return saved;
    }
    const local = getLocalData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    const id = catData.id || `cat-${Date.now()}`;
    const fullCat: Category = {
      id,
      name: catData.name || 'New Category',
      slug: catData.slug || (catData.name || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: catData.description || '',
      image_url: catData.image_url || '/images/products/ratlami_sev.jpg',
      type: catData.type || 'Namkeen',
      is_active: catData.is_active ?? true,
      is_deleted: false,
      display_order: catData.display_order ?? local.length + 1,
      ...catData
    } as Category;

    const idx = local.findIndex(c => c.id === id);
    if (idx >= 0) local[idx] = fullCat;
    else local.push(fullCat);
    setLocalData(STORAGE_KEYS.CATEGORIES, local);
    return fullCat;
  }

  static async deleteCategory(id: string, adminUser: string = 'Store Admin'): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.deleteCategory(id);
      await this.logAudit(adminUser, 'CATEGORY_DELETE', 'Category', id);
      return res;
    }
    const local = getLocalData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
    const c = local.find(x => x.id === id);
    if (c) {
      c.is_deleted = true;
      setLocalData(STORAGE_KEYS.CATEGORIES, local);
      return true;
    }
    return false;
  }

  // ----------------------------------------
  // 5. COUPONS
  // ----------------------------------------
  static async getCoupons(): Promise<Coupon[]> {
    if (isFirebaseConfigured) {
      try {
        const fbCoupons = await FirebaseDatabaseService.getCoupons();
        if (fbCoupons && fbCoupons.length > 0) return fbCoupons;
      } catch (err) {
        console.warn('Firestore fetch coupons error:', err);
      }
    }
    return getLocalData<Coupon[]>(STORAGE_KEYS.COUPONS, INITIAL_COUPONS).filter(c => !c.is_deleted);
  }

  static async saveCoupon(couponData: Partial<Coupon>, adminUser: string = 'Store Admin'): Promise<Coupon> {
    if (isFirebaseConfigured) {
      const saved = await FirebaseDatabaseService.saveCoupon(couponData);
      await this.logAudit(adminUser, couponData.id ? 'COUPON_UPDATE' : 'COUPON_CREATE', 'Coupon', saved.id, null, saved);
      return saved;
    }
    const local = getLocalData<Coupon[]>(STORAGE_KEYS.COUPONS, INITIAL_COUPONS);
    const id = couponData.id || `coup-${Date.now()}`;
    const fullCoupon: Coupon = {
      id,
      code: (couponData.code || 'COUPON').toUpperCase(),
      type: couponData.type || 'PERCENTAGE',
      value: couponData.value || 10,
      min_order_value: couponData.min_order_value || 0,
      max_discount_amount: couponData.max_discount_amount,
      expiry_date: couponData.expiry_date,
      usage_limit: couponData.usage_limit || 100,
      used_count: couponData.used_count || 0,
      is_active: couponData.is_active ?? true,
      is_deleted: false,
      created_at: new Date().toISOString()
    };
    const idx = local.findIndex(c => c.id === id);
    if (idx >= 0) local[idx] = fullCoupon;
    else local.push(fullCoupon);
    setLocalData(STORAGE_KEYS.COUPONS, local);
    return fullCoupon;
  }

  static async deleteCoupon(id: string, adminUser: string = 'Store Admin'): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.deleteCoupon(id);
      await this.logAudit(adminUser, 'COUPON_DELETE', 'Coupon', id);
      return res;
    }
    const local = getLocalData<Coupon[]>(STORAGE_KEYS.COUPONS, INITIAL_COUPONS);
    const c = local.find(x => x.id === id);
    if (c) {
      c.is_deleted = true;
      setLocalData(STORAGE_KEYS.COUPONS, local);
      return true;
    }
    return false;
  }

  static async validateCoupon(
    code: string,
    cartSubtotal: number
  ): Promise<{ valid: boolean; discount: number; message: string; coupon?: Coupon }> {
    if (!code) return { valid: false, discount: 0, message: 'Please enter a coupon code' };

    const coupons = await this.getCoupons();
    const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase().trim() && !c.is_deleted);

    if (!coupon) {
      return { valid: false, discount: 0, message: 'Invalid coupon code' };
    }

    if (!coupon.is_active) {
      return { valid: false, discount: 0, message: 'This coupon is no longer active' };
    }

    if (coupon.expiry_date && new Date(coupon.expiry_date) < new Date()) {
      return { valid: false, discount: 0, message: 'This coupon has expired' };
    }

    if (coupon.usage_limit && (coupon.used_count || 0) >= coupon.usage_limit) {
      return { valid: false, discount: 0, message: 'Coupon redemption limit reached' };
    }

    const minOrder = Number(coupon.min_order_value || 0);
    if (cartSubtotal < minOrder) {
      return { valid: false, discount: 0, message: `Minimum cart value of ₹${minOrder} required for this coupon` };
    }

    let discount = 0;
    if (coupon.type === 'PERCENTAGE') {
      discount = (cartSubtotal * Number(coupon.value)) / 100;
      if (coupon.max_discount_amount && discount > Number(coupon.max_discount_amount)) {
        discount = Number(coupon.max_discount_amount);
      }
    } else {
      discount = Number(coupon.value);
    }
    discount = Math.min(discount, cartSubtotal);

    return {
      valid: true,
      discount: Math.round(discount),
      message: `Coupon applied! Saved ₹${Math.round(discount)}`,
      coupon
    };
  }

  // ----------------------------------------
  // 6. DELIVERY PINCODES & COVERAGE
  // ----------------------------------------
  static async getPincodes(): Promise<DeliveryPincode[]> {
    const local = getLocalData<DeliveryPincode[]>(STORAGE_KEYS.PINCODES, []);
    
    // Always merge INITIAL_PINCODES so store areas (Khoraj, Adalaj, Gandhinagar, Ahmedabad) are guaranteed
    const map = new Map<string, DeliveryPincode>();
    for (const p of INITIAL_PINCODES) {
      map.set(p.pincode, p);
    }
    for (const p of local) {
      map.set(p.pincode, p);
    }

    if (isFirebaseConfigured) {
      try {
        const fbPins = await FirebaseDatabaseService.getDeliveryPincodes();
        if (fbPins && fbPins.length > 0) {
          for (const p of fbPins) {
            map.set(p.pincode, p);
          }
        }
      } catch (err) {
        console.warn('Firestore fetch pincodes error:', err);
      }
    }

    const merged = Array.from(map.values());
    setLocalData(STORAGE_KEYS.PINCODES, merged);
    return merged;
  }

  static async checkDeliveryPincode(
    pincode: string
  ): Promise<{ available: boolean; info?: DeliveryPincode; message: string }> {
    if (!pincode || pincode.trim().length !== 6 || !/^\d{6}$/.test(pincode.trim())) {
      return { available: false, message: 'Please enter a valid 6-digit Indian PIN code' };
    }

    const cleanPin = pincode.trim();
    const allPincodes = await this.getPincodes();
    const found = allPincodes.find(p => p.pincode === cleanPin && p.is_active);

    if (found) {
      return {
        available: true,
        info: found,
        message: `Delivery available to ${found.area_name}, ${found.city}! Estimated delivery: ${found.estimated_days} business day(s).`
      };
    }

    // Auto-support all Gujarat local pincodes (Gandhinagar / Ahmedabad region 38xxxx)
    if (cleanPin.startsWith('38')) {
      const isGnr = cleanPin.startsWith('382');
      const isAhmd = cleanPin.startsWith('380');
      const autoArea = isGnr ? 'Gandhinagar / Adalaj Local Area' : (isAhmd ? 'Ahmedabad / SG Highway Local Area' : 'Gujarat Delivery Area');
      const autoCity = isGnr ? 'Gandhinagar' : 'Ahmedabad';

      const autoPin: DeliveryPincode = {
        id: `pin-auto-${cleanPin}`,
        pincode: cleanPin,
        area_name: autoArea,
        city: autoCity,
        state: 'Gujarat',
        delivery_charge: 30,
        min_order_free_delivery: 250,
        estimated_days: 1,
        is_active: true,
        created_at: new Date().toISOString()
      };

      return {
        available: true,
        info: autoPin,
        message: `Delivery available in ${autoArea}! Direct Express Delivery by VijayRath Team within 2-3 hours.`
      };
    }

    // For other valid 6-digit Indian pincodes, allow with standard delivery
    const standardPin: DeliveryPincode = {
      id: `pin-std-${cleanPin}`,
      pincode: cleanPin,
      area_name: 'Store Delivery Area',
      city: 'Gujarat / India',
      state: 'India',
      delivery_charge: 40,
      min_order_free_delivery: 350,
      estimated_days: 2,
      is_active: true,
      created_at: new Date().toISOString()
    };

    return {
      available: true,
      info: standardPin,
      message: `Delivery available to PIN code ${cleanPin}! Estimated delivery: 1-2 business days.`
    };
  }

  static async savePincode(pincodeData: Partial<DeliveryPincode>, adminUser: string = 'Store Admin'): Promise<DeliveryPincode> {
    if (isFirebaseConfigured) {
      const saved = await FirebaseDatabaseService.savePincode(pincodeData);
      await this.logAudit(adminUser, pincodeData.id ? 'PINCODE_UPDATE' : 'PINCODE_CREATE', 'Pincode', saved.id, null, saved);
      return saved;
    }
    const local = getLocalData<DeliveryPincode[]>(STORAGE_KEYS.PINCODES, INITIAL_PINCODES);
    const id = pincodeData.id || `pin-${pincodeData.pincode || Date.now()}`;
    const fullPin: DeliveryPincode = {
      id,
      pincode: pincodeData.pincode || '452001',
      area_name: pincodeData.area_name || 'Indore Central',
      city: pincodeData.city || 'Indore',
      state: pincodeData.state || 'Madhya Pradesh',
      delivery_charge: pincodeData.delivery_charge ?? 40,
      min_order_free_delivery: pincodeData.min_order_free_delivery ?? 500,
      estimated_days: pincodeData.estimated_days ?? 2,
      is_active: pincodeData.is_active ?? true,
      created_at: new Date().toISOString()
    };
    const idx = local.findIndex(p => p.id === id);
    if (idx >= 0) local[idx] = fullPin;
    else local.push(fullPin);
    setLocalData(STORAGE_KEYS.PINCODES, local);
    return fullPin;
  }

  // ----------------------------------------
  // 7. ORDERS & CHECKOUT
  // ----------------------------------------
  static async getOrders(): Promise<Order[]> {
    const localOrders = getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
    if (isFirebaseConfigured) {
      try {
        const fbOrders = await FirebaseDatabaseService.getOrders();
        if (fbOrders && fbOrders.length > 0) {
          // Merge Firestore orders with any local orders not present in Firestore
          const combined = [...fbOrders];
          for (const lOrd of localOrders) {
            if (!combined.some(o => o.id === lOrd.id || o.order_number === lOrd.order_number)) {
              combined.push(lOrd);
            }
          }
          return combined.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }
      } catch (err) {
        console.warn('Firestore fetch orders error:', err);
      }
    }
    return localOrders;
  }

  static async getOrderById(id: string): Promise<Order | null> {
    if (!id) return null;

    // 1. Immediately check local storage cache (fastest response, guaranteed for current session orders)
    const localOrders = getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
    const localFound = localOrders.find(o => o.id === id || o.order_number === id);
    if (localFound) return localFound;

    // 2. Check Firestore
    if (isFirebaseConfigured) {
      try {
        const ord = await FirebaseDatabaseService.getOrderById(id);
        if (ord) return ord;
      } catch (err) {
        console.warn('Firestore getOrderById error:', err);
      }
    }

    // 3. Fallback to combined list
    const allOrders = await this.getOrders();
    return allOrders.find(o => o.id === id || o.order_number === id) || null;
  }

  static async getOrdersByUserId(userId: string): Promise<Order[]> {
    if (!userId) return [];
    const all = await this.getOrders();
    return all.filter(o => o.user_id === userId);
  }

  static async createOrder(orderData: Omit<Order, 'id' | 'order_number' | 'created_at'> & { status?: OrderStatus }): Promise<Order> {
    const orderNumber = `VR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    if (isFirebaseConfigured) {
      try {
        const res = await FirebaseDatabaseService.createOrder({
          ...orderData,
          order_number: orderNumber
        });
        if (res.success && res.order) {
          await this.createNotification(
            'ADMIN',
            `New Order Received #${res.order.order_number}`,
            `Customer ${orderData.customer_name} placed order #${res.order.order_number} for ₹${orderData.total_amount}.`,
            'ORDER',
            `/admin/orders`
          );
          if (orderData.user_id) {
            await this.createNotification(
              'CUSTOMER',
              `Order Confirmed #${res.order.order_number}`,
              `Your order #${res.order.order_number} of ₹${orderData.total_amount} has been placed successfully!`,
              'ORDER',
              `/user/orders/${res.order.id}`,
              orderData.user_id
            );
          }
          await this.logAudit(orderData.customer_name, 'ORDER_CREATE', 'Order', res.order.id, null, {
            order_number: res.order.order_number,
            total: orderData.total_amount
          });
          return res.order;
        }
      } catch (e) {
        console.warn('Firestore order placement fallback to local:', e);
      }
    }

    const orderId = 'ord-' + Date.now();
    const localOrd: Order = {
      id: orderId,
      order_number: orderNumber,
      user_id: orderData.user_id,
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      customer_phone: orderData.customer_phone,
      shipping_address: orderData.shipping_address,
      subtotal: orderData.subtotal,
      coupon_code: orderData.coupon_code,
      discount_amount: orderData.discount_amount || 0,
      shipping_fee: orderData.shipping_fee || 0,
      tax_amount: orderData.tax_amount || 0,
      total_amount: orderData.total_amount,
      status: (orderData.status || 'ORDER_PLACED') as OrderStatus,
      payment_method: orderData.payment_method,
      payment_status: orderData.payment_status,
      reward_points_earned: orderData.reward_points_earned,
      reward_points_redeemed: orderData.reward_points_redeemed,
      notes: orderData.notes,
      created_at: new Date().toISOString(),
      items: orderData.items.map((it, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        order_id: orderId,
        product_id: it.product_id,
        variant_id: it.variant_id,
        product_name: it.product_name,
        product_image: it.product_image,
        weight_label: it.weight_label,
        unit_price: it.unit_price,
        quantity: it.quantity,
        total_price: it.total_price
      })),
      status_history: [
        {
          id: `sh-${Date.now()}`,
          order_id: orderId,
          new_status: 'ORDER_PLACED',
          changed_by: `Customer (${orderData.customer_name})`,
          notes: 'Order placed successfully',
          timestamp: new Date().toISOString()
        }
      ]
    };
    const orders = getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
    orders.unshift(localOrd);
    setLocalData(STORAGE_KEYS.ORDERS, orders);
    return localOrd;
  }

  static async updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    changedBy: string = 'Store Admin',
    notes?: string
  ): Promise<Order> {
    if (isFirebaseConfigured) {
      await FirebaseDatabaseService.updateOrderStatus(orderId, newStatus);
      await this.logAudit(changedBy, 'ORDER_STATUS_UPDATE', 'Order', orderId, null, { status: newStatus, notes });
      const updated = await this.getOrderById(orderId);
      if (updated) {
        if (updated.user_id) {
          await this.createNotification(
            'CUSTOMER',
            `Order Status Updated: #${updated.order_number}`,
            `Your order status has been updated to ${newStatus.replace(/_/g, ' ')}.`,
            'ORDER',
            `/user/orders/${updated.id}`,
            updated.user_id
          );
        }
        return updated;
      }
    }

    const localOrders = getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
    const ord = localOrders.find(o => o.id === orderId);
    if (!ord) throw new Error('Order not found');
    ord.status = newStatus;
    ord.updated_at = new Date().toISOString();
    setLocalData(STORAGE_KEYS.ORDERS, localOrders);
    return ord;
  }

  // ----------------------------------------
  // 8. REVIEWS & MODERATION
  // ----------------------------------------
  static async getReviews(productId?: string): Promise<ProductReview[]> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.getReviews(productId);
    }
    const local = getLocalData<ProductReview[]>(STORAGE_KEYS.REVIEWS, []);
    return local.filter(r => !r.is_deleted && (!productId || r.product_id === productId));
  }

  static async submitReview(
    productIdOrData: string | Omit<ProductReview, 'id' | 'created_at' | 'status'>,
    orderId?: string,
    userId?: string,
    customerName?: string,
    rating?: number,
    reviewText?: string
  ): Promise<ProductReview> {
    const data: Omit<ProductReview, 'id' | 'created_at' | 'status'> =
      typeof productIdOrData === 'object'
        ? productIdOrData
        : {
            product_id: productIdOrData,
            order_id: orderId || '',
            user_id: userId || '',
            customer_name: customerName || 'Customer',
            rating: rating || 5,
            review_text: reviewText || ''
          };

    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.submitReview(data);
      await this.createNotification(
        'ADMIN',
        'New Customer Review Submitted',
        `${data.customer_name} left a ${data.rating}-star review awaiting moderation.`,
        'REVIEW',
        '/admin/reviews'
      );
      await this.logAudit(data.customer_name, 'REVIEW_SUBMIT', 'Review', res.id);
      return res;
    }

    const local = getLocalData<ProductReview[]>(STORAGE_KEYS.REVIEWS, []);
    const rev: ProductReview = {
      id: `rev-${Date.now()}`,
      product_id: data.product_id,
      order_id: data.order_id,
      user_id: data.user_id,
      customer_name: data.customer_name,
      rating: data.rating,
      review_text: data.review_text,
      status: 'PENDING',
      is_deleted: false,
      created_at: new Date().toISOString()
    };
    local.unshift(rev);
    setLocalData(STORAGE_KEYS.REVIEWS, local);
    return rev;
  }

  static async moderateReview(reviewId: string, newStatus: ReviewStatus, adminUser: string = 'Store Admin'): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.moderateReview(reviewId, newStatus);
      await this.logAudit(adminUser, 'REVIEW_MODERATE', 'Review', reviewId, null, { status: newStatus });
      return res;
    }
    const local = getLocalData<ProductReview[]>(STORAGE_KEYS.REVIEWS, []);
    const r = local.find(x => x.id === reviewId);
    if (r) {
      r.status = newStatus;
      setLocalData(STORAGE_KEYS.REVIEWS, local);
      return true;
    }
    return false;
  }

  // ----------------------------------------
  // 9. CUSTOMER SUPPORT
  // ----------------------------------------
  static async getSupportTickets(): Promise<SupportTicket[]> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.getSupportTickets();
    }
    return getLocalData<SupportTicket[]>(STORAGE_KEYS.SUPPORT, []);
  }

  static async createSupportTicket(data: Omit<SupportTicket, 'id' | 'created_at' | 'status'>): Promise<SupportTicket> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.createSupportTicket(data);
      await this.createNotification(
        'ADMIN',
        `New Support Ticket: ${data.subject}`,
        `Query from ${data.name} (${data.email}).`,
        'SUPPORT',
        '/admin/support'
      );
      return res;
    }
    const local = getLocalData<SupportTicket[]>(STORAGE_KEYS.SUPPORT, []);
    const ticket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      user_id: data.user_id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      message: data.message,
      status: 'PENDING',
      created_at: new Date().toISOString()
    };
    local.unshift(ticket);
    setLocalData(STORAGE_KEYS.SUPPORT, local);
    return ticket;
  }

  static async updateSupportTicket(
    id: string,
    status: SupportStatus,
    adminResponse?: string,
    adminUser: string = 'Store Admin'
  ): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.updateSupportTicket(id, status, adminResponse);
      await this.logAudit(adminUser, 'SUPPORT_TICKET_UPDATE', 'Settings', id, null, { status, adminResponse });
      return res;
    }
    const local = getLocalData<SupportTicket[]>(STORAGE_KEYS.SUPPORT, []);
    const t = local.find(x => x.id === id);
    if (t) {
      t.status = status;
      t.admin_response = adminResponse;
      setLocalData(STORAGE_KEYS.SUPPORT, local);
      return true;
    }
    return false;
  }

  // ----------------------------------------
  // 10. FAQS
  // ----------------------------------------
  static async getFAQs(): Promise<FAQItem[]> {
    if (isFirebaseConfigured) {
      try {
        const fbFaqs = await FirebaseDatabaseService.getFAQs();
        if (fbFaqs && fbFaqs.length > 0) return fbFaqs;
      } catch (err) {
        console.warn('Firestore fetch FAQs error:', err);
      }
    }
    return getLocalData<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
  }

  static async saveFAQ(faqData: Partial<FAQItem>, adminUser: string = 'Store Admin'): Promise<FAQItem> {
    if (isFirebaseConfigured) {
      const saved = await FirebaseDatabaseService.saveFAQ(faqData);
      await this.logAudit(adminUser, faqData.id ? 'FAQ_UPDATE' : 'FAQ_CREATE', 'FAQ', saved.id, null, saved);
      return saved;
    }
    const local = getLocalData<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    const id = faqData.id || `faq-${Date.now()}`;
    const fullFaq: FAQItem = {
      id,
      category: faqData.category || 'General',
      question: faqData.question || 'Question',
      answer: faqData.answer || 'Answer',
      display_order: faqData.display_order ?? local.length + 1,
      is_active: faqData.is_active ?? true
    };
    const idx = local.findIndex(f => f.id === id);
    if (idx >= 0) local[idx] = fullFaq;
    else local.push(fullFaq);
    setLocalData(STORAGE_KEYS.FAQS, local);
    return fullFaq;
  }

  static async deleteFAQ(id: string, adminUser: string = 'Store Admin'): Promise<boolean> {
    if (isFirebaseConfigured) {
      const res = await FirebaseDatabaseService.deleteFAQ(id);
      await this.logAudit(adminUser, 'FAQ_DELETE', 'FAQ', id);
      return res;
    }
    const local = getLocalData<FAQItem[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
    const filtered = local.filter(f => f.id !== id);
    setLocalData(STORAGE_KEYS.FAQS, filtered);
    return true;
  }

  // ----------------------------------------
  // 11. ADDRESSES
  // ----------------------------------------
  static async getAddresses(userId: string): Promise<Address[]> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.getAddresses(userId);
    }
    const local = getLocalData<Address[]>(STORAGE_KEYS.ADDRESSES, []);
    return local.filter(a => a.user_id === userId);
  }

  static async saveAddress(address: Partial<Address> & { user_id: string }): Promise<Address> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.saveAddress(address);
    }
    const local = getLocalData<Address[]>(STORAGE_KEYS.ADDRESSES, []);
    const id = address.id || `addr-${Date.now()}`;
    const fullAddr: Address = {
      id,
      user_id: address.user_id,
      full_name: address.full_name || 'Customer',
      phone: address.phone || '',
      address_line1: address.address_line1 || '',
      address_line2: address.address_line2,
      city: address.city || 'Indore',
      state: address.state || 'Madhya Pradesh',
      pincode: address.pincode || '452001',
      is_default: address.is_default ?? false
    };
    if (fullAddr.is_default) {
      local.forEach(a => {
        if (a.user_id === address.user_id) a.is_default = false;
      });
    }
    const idx = local.findIndex(a => a.id === id);
    if (idx >= 0) local[idx] = fullAddr;
    else local.push(fullAddr);
    setLocalData(STORAGE_KEYS.ADDRESSES, local);
    return fullAddr;
  }

  static async deleteAddress(id: string): Promise<boolean> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.deleteAddress(id);
    }
    const local = getLocalData<Address[]>(STORAGE_KEYS.ADDRESSES, []);
    const filtered = local.filter(a => a.id !== id);
    setLocalData(STORAGE_KEYS.ADDRESSES, filtered);
    return true;
  }

  // ----------------------------------------
  // 12. BUSINESS SETTINGS & GEOLOCATION
  // ----------------------------------------
  static async getBusinessSettings(): Promise<BusinessSettings> {
    if (isFirebaseConfigured) {
      try {
        const fbSettings = await FirebaseDatabaseService.getSettings();
        if (fbSettings) return { ...INITIAL_BUSINESS_SETTINGS, ...fbSettings };
      } catch (err) {
        console.warn('Firestore fetch settings error:', err);
      }
    }
    return getLocalData<BusinessSettings>(STORAGE_KEYS.SETTINGS, INITIAL_BUSINESS_SETTINGS);
  }

  static async saveBusinessSettings(
    settings: Partial<BusinessSettings>,
    adminUser: string = 'Store Admin'
  ): Promise<BusinessSettings> {
    if (isFirebaseConfigured) {
      await FirebaseDatabaseService.saveSettings(settings);
      await this.logAudit(adminUser, 'BUSINESS_SETTINGS_UPDATE', 'Settings', 'store_config', null, settings);
      const updated = await this.getBusinessSettings();
      return updated;
    }
    const current = await this.getBusinessSettings();
    const merged = { ...current, ...settings };
    setLocalData(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  }

  static async calculateDeliveryEligibilityAndFee(
    customerLat: number,
    customerLon: number,
    cartSubtotal: number
  ): Promise<{
    is_eligible: boolean;
    distance_km: number;
    shipping_fee: number;
    is_free_delivery: boolean;
    max_service_radius_km: number;
    free_delivery_radius_km: number;
    min_order_free_delivery: number;
    status: 'ELIGIBLE' | 'OUTSIDE_SERVICE_AREA' | 'PERMISSION_REQUIRED' | 'LOCATION_ERROR';
    message: string;
  }> {
    const settings = await this.getBusinessSettings();
    const distance = calculateHaversineDistance(
      settings.shop_latitude || 22.7196,
      settings.shop_longitude || 75.8577,
      customerLat,
      customerLon
    );

    const maxRadius = 0;
    const freeRadius = settings.free_delivery_radius_km || 2.0;
    const minFreeOrder = settings.min_order_free_delivery || 250.0;
    const ratePerKm = settings.charge_per_km || 10.0;
    const rounding = settings.distance_rounding_method || 'EXACT';

    // Check Free Delivery Eligibility
    if (distance <= freeRadius && cartSubtotal >= minFreeOrder) {
      return {
        is_eligible: true,
        distance_km: distance,
        shipping_fee: 0,
        is_free_delivery: true,
        max_service_radius_km: maxRadius,
        free_delivery_radius_km: freeRadius,
        min_order_free_delivery: minFreeOrder,
        status: 'ELIGIBLE',
        message: `Eligible for FREE DELIVERY (${distance} KM from shop)!`
      };
    }

    // Distance-Based Pricing Calculation
    let billableDistance = distance;
    if (rounding === 'ROUND_UP') billableDistance = Math.ceil(distance);
    else if (rounding === 'ROUND_DOWN') billableDistance = Math.floor(distance);
    else if (rounding === 'NEAREST') billableDistance = Math.round(distance);

    let fee = Number((billableDistance * ratePerKm).toFixed(2));
    if (settings.min_delivery_charge && fee < settings.min_delivery_charge) {
      fee = settings.min_delivery_charge;
    }

    let noteMessage = `Delivery distance: ${distance} KM. Calculated delivery charge: ₹${fee}.`;
    if (distance <= freeRadius && cartSubtotal < minFreeOrder) {
      noteMessage = `Add ₹${(minFreeOrder - cartSubtotal).toFixed(2)} more for FREE delivery! Distance: ${distance} KM. Delivery charge: ₹${fee}.`;
    }

    return {
      is_eligible: true,
      distance_km: distance,
      shipping_fee: fee,
      is_free_delivery: false,
      max_service_radius_km: maxRadius,
      free_delivery_radius_km: freeRadius,
      min_order_free_delivery: minFreeOrder,
      status: 'ELIGIBLE',
      message: noteMessage
    };
  }

  // ----------------------------------------
  // 13. CUSTOMERS
  // ----------------------------------------
  static async getCustomers(): Promise<UserProfile[]> {
    if (isFirebaseConfigured) {
      const fbCustomers = await FirebaseDatabaseService.getCustomers();
      if (fbCustomers && fbCustomers.length > 0) return fbCustomers;
    }
    const orders = await this.getOrders();
    const map = new Map<string, UserProfile>();
    orders.forEach(o => {
      const id = o.user_id || o.customer_email || o.customer_phone;
      if (id && !map.has(id)) {
        map.set(id, {
          id,
          phone: o.customer_phone,
          full_name: o.customer_name,
          email: o.customer_email,
          role: 'CUSTOMER',
          loyalty_points: o.reward_points_earned || 0,
          created_at: o.created_at
        });
      }
    });
    return Array.from(map.values());
  }

  // ----------------------------------------
  // 14. DASHBOARD ANALYTICS
  // ----------------------------------------
  static async getDashboardStats(): Promise<DashboardStats> {
    const orders = await this.getOrders();
    const prods = await this.getProducts();

    const completedOrders = orders.filter(o => o.status === 'DELIVERED');
    const pendingOrders = orders.filter(
      o =>
        o.status === 'ORDER_PLACED' ||
        o.status === 'CONFIRMED' ||
        o.status === 'PROCESSING' ||
        o.status === 'READY_DISPATCHED'
    );
    const cancelledOrders = orders.filter(o => o.status === 'CANCELLED');

    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total_amount, 0);
    const lowStockProducts = prods.filter(p => p.stock_quantity > 0 && p.stock_quantity <= 10).length;
    const outOfStockProducts = prods.filter(p => p.stock_quantity === 0).length;

    const userIds = new Set(orders.map(o => o.user_id || o.customer_email));
    const avgOrderValue = completedOrders.length > 0 ? Math.round(totalRevenue / completedOrders.length) : 0;

    return {
      totalCustomers: userIds.size,
      totalOrders: orders.length,
      pendingOrders: pendingOrders.length,
      completedOrders: completedOrders.length,
      cancelledOrders: cancelledOrders.length,
      totalProducts: prods.length,
      lowStockProducts,
      outOfStockProducts,
      totalRevenue,
      averageOrderValue: avgOrderValue
    };
  }

  // ----------------------------------------
  // 15. REPORT CSV EXPORT GENERATOR
  // ----------------------------------------
  static async exportReportCSV(reportType: 'sales' | 'orders' | 'inventory' | 'customers' | 'coupons'): Promise<string> {
    if (reportType === 'orders' || reportType === 'sales') {
      const orders = await this.getOrders();
      let csv = 'Order Number,Customer Name,Email,Status,Subtotal,Discount,Shipping,Total,Payment Method,Created At\n';
      orders.forEach(o => {
        csv += `"${o.order_number}","${o.customer_name}","${o.customer_email}","${o.status}",${o.subtotal},${o.discount_amount || 0},${o.shipping_fee},${o.total_amount},"${o.payment_method}","${o.created_at}"\n`;
      });
      return csv;
    } else if (reportType === 'inventory') {
      const prods = await this.getProducts();
      let csv = 'SKU,Product Name,Category,Price,Total Stock,Status\n';
      prods.forEach(p => {
        const status = p.stock_quantity === 0 ? 'Out of Stock' : p.stock_quantity <= 10 ? 'Low Stock' : 'In Stock';
        csv += `"${p.sku}","${p.name}","${p.category_name || 'General'}",${p.price},${p.stock_quantity},"${status}"\n`;
      });
      return csv;
    } else if (reportType === 'coupons') {
      const coupons = await this.getCoupons();
      let csv = 'Code,Type,Value,Min Order,Used Count,Usage Limit,Active,Expiry\n';
      coupons.forEach(c => {
        csv += `"${c.code}","${c.type}",${c.value},${c.min_order_value},${c.used_count},${c.usage_limit},${c.is_active},"${c.expiry_date || 'N/A'}"\n`;
      });
      return csv;
    }
    return 'Report Data Empty';
  }

  // ----------------------------------------
  // 17. PAYMENTS & UPI QR
  // ----------------------------------------
  static async createPaymentRecord(payment: PaymentRecord): Promise<boolean> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.createPaymentRecord(payment);
    }
    const payments = getLocalData<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, []);
    payments.unshift(payment);
    setLocalData(STORAGE_KEYS.PAYMENTS, payments);
    return true;
  }

  static async getPaymentRecordById(id: string): Promise<PaymentRecord | null> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.getPaymentRecordById(id);
    }
    const payments = getLocalData<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, []);
    return payments.find(p => p.id === id) || null;
  }

  static async getPaymentRecordByOrderId(orderId: string): Promise<PaymentRecord | null> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.getPaymentRecordByOrderId(orderId);
    }
    const payments = getLocalData<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, []);
    return payments.find(p => p.order_id === orderId) || null;
  }

  static async updatePaymentRecord(id: string, updates: Partial<PaymentRecord>): Promise<boolean> {
    if (isFirebaseConfigured) {
      return await FirebaseDatabaseService.updatePaymentRecord(id, updates);
    }
    const payments = getLocalData<PaymentRecord[]>(STORAGE_KEYS.PAYMENTS, []);
    const idx = payments.findIndex(p => p.id === id);
    if (idx !== -1) {
      payments[idx] = { ...payments[idx], ...updates, updated_at: new Date().toISOString() };
      setLocalData(STORAGE_KEYS.PAYMENTS, payments);
      return true;
    }
    return false;
  }

  static async updateOrderPaymentStatus(
    orderId: string,
    paymentStatus: PaymentStatus | string,
    extraFields: Partial<Order> = {}
  ): Promise<Order | null> {
    if (isFirebaseConfigured) {
      await FirebaseDatabaseService.updateOrderPaymentStatus(orderId, paymentStatus, extraFields);
      const ord = await this.getOrderById(orderId);
      if (ord) {
        if (paymentStatus === 'PAID') {
          await this.logAudit(
            'System / Payment Gateway',
            'ORDER_PAYMENT_SUCCESS',
            'Order',
            orderId,
            null,
            { payment_status: 'PAID', ...extraFields }
          );
        }
        return ord;
      }
    }

    const localOrders = getLocalData<Order[]>(STORAGE_KEYS.ORDERS, []);
    const ord = localOrders.find(o => o.id === orderId);
    if (ord) {
      ord.payment_status = paymentStatus;
      Object.assign(ord, extraFields);
      ord.updated_at = new Date().toISOString();
      if (paymentStatus === 'PAID') {
        ord.status = 'CONFIRMED';
        ord.status_history = ord.status_history || [];
        ord.status_history.push({
          id: `sh-${Date.now()}`,
          order_id: orderId,
          previous_status: 'ORDER_PLACED',
          new_status: 'CONFIRMED',
          changed_by: 'UPI QR Payment Gateway',
          notes: 'Payment verified and captured via UPI QR Code',
          timestamp: new Date().toISOString()
        });
      }
      setLocalData(STORAGE_KEYS.ORDERS, localOrders);
      return ord;
    }
    return null;
  }
}

export const DB = DatabaseService;
