import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { firestore, isFirebaseConfigured } from '../lib/firebase';
import {
  Category,
  Product,
  Order,
  OrderStatus,
  Coupon,
  DeliveryPincode,
  FAQItem,
  BusinessSettings,
  UserProfile,
  Address,
  AuditLogEntry,
  NotificationItem,
  ProductReview,
  SupportTicket,
  InventoryLog,
  ReviewStatus,
  SupportStatus,
  PaymentRecord,
  PaymentStatus,
  PaymentProvider
} from '../types';

// Utility helper to strip undefined fields recursively for Firestore compatibility
function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) return null as any;
  if (Array.isArray(data)) {
    return data.map(item => sanitizeForFirestore(item)) as any;
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const cleanObj: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        cleanObj[key] = sanitizeForFirestore(value);
      }
    }
    return cleanObj as any;
  }
  return data;
}

export class FirebaseDatabaseService {
  // ------------------------------------------
  // 1. AUDIT LOGS
  // ------------------------------------------
  static async logAudit(
    userName: string,
    action: string,
    targetEntity: AuditLogEntry['target_entity'],
    targetId?: string,
    prevValue?: any,
    newValue?: any,
    metadata?: any
  ): Promise<void> {
    if (!isFirebaseConfigured) return;
    try {
      const colRef = collection(firestore, 'audit_logs');
      await addDoc(colRef, {
        user_name: userName,
        action,
        target_entity: targetEntity,
        target_id: targetId || null,
        previous_value: prevValue ? JSON.stringify(prevValue) : null,
        new_value: newValue ? JSON.stringify(newValue) : null,
        metadata: metadata ? JSON.stringify(metadata) : null,
        timestamp: new Date().toISOString()
      });
    } catch (e) {
      console.warn('Firestore audit log write error:', e);
    }
  }

  static async getAuditLogs(): Promise<AuditLogEntry[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'audit_logs');
      const snap = await getDocs(colRef);
      const list: AuditLogEntry[] = [];
      snap.forEach(d => {
        const data = d.data();
        list.push({
          id: d.id,
          user_id: data.user_id,
          user_name: data.user_name || 'Admin',
          action: data.action,
          target_entity: data.target_entity,
          target_id: data.target_id,
          previous_value: data.previous_value,
          new_value: data.new_value,
          metadata: data.metadata,
          timestamp: data.timestamp || data.created_at || new Date().toISOString()
        });
      });
      return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (e) {
      console.warn('Firestore getAuditLogs error:', e);
      return [];
    }
  }

  // ------------------------------------------
  // 2. NOTIFICATIONS
  // ------------------------------------------
  static async createNotification(
    recipientType: 'ADMIN' | 'CUSTOMER',
    title: string,
    message: string,
    type: 'ORDER' | 'INVENTORY' | 'SUPPORT' | 'REVIEW' | 'CUSTOMER',
    link?: string,
    userId?: string
  ): Promise<void> {
    if (!isFirebaseConfigured) return;
    try {
      const colRef = collection(firestore, 'notifications');
      await addDoc(colRef, {
        recipient_type: recipientType,
        user_id: userId || null,
        title,
        message,
        type,
        link: link || null,
        is_read: false,
        created_at: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Firestore notification write error:', err);
    }
  }

  static async getNotifications(recipientType: 'ADMIN' | 'CUSTOMER', userId?: string): Promise<NotificationItem[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'notifications');
      const snap = await getDocs(colRef);
      const list: NotificationItem[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (data.recipient_type === recipientType) {
          if (recipientType === 'CUSTOMER' && userId && data.user_id !== userId) {
            return;
          }
          list.push({
            id: d.id,
            recipient_type: data.recipient_type,
            user_id: data.user_id,
            title: data.title,
            message: data.message,
            type: data.type,
            link: data.link,
            is_read: data.is_read ?? false,
            created_at: data.created_at || new Date().toISOString()
          });
        }
      });
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } catch (err) {
      console.warn('Firestore getNotifications error:', err);
      return [];
    }
  }

  static async markNotificationRead(id: string): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'notifications', id);
      await updateDoc(docRef, { is_read: true });
      return true;
    } catch (e) {
      return false;
    }
  }

  // ------------------------------------------
  // 3. CATEGORIES
  // ------------------------------------------
  static async getCategories(): Promise<Category[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'categories');
      const snap = await getDocs(colRef);
      const items: Category[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (!data.is_deleted) {
          items.push({ id: d.id, ...data } as Category);
        }
      });
      return items.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    } catch (err) {
      console.warn('Firestore getCategories error:', err);
      return [];
    }
  }

  static async saveCategory(catData: Partial<Category>): Promise<Category> {
    const id = catData.id || `cat-${Date.now()}`;
    const payload = {
      ...catData,
      id,
      is_deleted: catData.is_deleted ?? false,
      updated_at: new Date().toISOString()
    };
    const docRef = doc(firestore, 'categories', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as Category;
  }

  static async deleteCategory(id: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'categories', id);
      await updateDoc(docRef, { is_deleted: true, updated_at: new Date().toISOString() });
      return true;
    } catch (e) {
      console.error('Firestore deleteCategory error:', e);
      return false;
    }
  }

  // ------------------------------------------
  // 4. PRODUCTS & INVENTORY
  // ------------------------------------------
  static async getProducts(): Promise<Product[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'products');
      const snap = await getDocs(colRef);
      const items: Product[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (!data.is_deleted) {
          items.push({ id: d.id, ...data } as Product);
        }
      });
      return items;
    } catch (err) {
      console.warn('Firestore getProducts error:', err);
      return [];
    }
  }

  static async getProductById(id: string): Promise<Product | null> {
    if (!isFirebaseConfigured) return null;
    try {
      const docRef = doc(firestore, 'products', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        if (!data.is_deleted) return { id: snap.id, ...data } as Product;
      }
      return null;
    } catch (e) {
      console.warn('Firestore getProductById error:', e);
      return null;
    }
  }

  static async saveProduct(prodData: Partial<Product>): Promise<Product> {
    const id = prodData.id || `prod-${Date.now()}`;
    const payload = {
      ...prodData,
      id,
      is_deleted: prodData.is_deleted ?? false,
      updated_at: new Date().toISOString()
    };
    const docRef = doc(firestore, 'products', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as Product;
  }

  static async deleteProduct(id: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'products', id);
      await updateDoc(docRef, { is_deleted: true, updated_at: new Date().toISOString() });
      return true;
    } catch (e) {
      console.error('Firestore deleteProduct error:', e);
      return false;
    }
  }

  static async updateStock(
    productId: string,
    variantId?: string,
    newStock: number = 0,
    reason: string = 'Manual Adjustment',
    changedBy: string = 'Store Admin'
  ): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'products', productId);
      const snap = await getDoc(docRef);
      if (!snap.exists()) return false;
      const data = snap.data() as Product;
      const prevStock = data.stock_quantity ?? 0;

      if (variantId && data.variants && data.variants.length > 0) {
        const updatedVariants = data.variants.map(v => (v.id === variantId ? { ...v, stock: newStock } : v));
        const totalStock = updatedVariants.reduce((sum, v) => sum + (v.stock || 0), 0);
        await updateDoc(docRef, {
          variants: updatedVariants,
          stock_quantity: totalStock,
          updated_at: new Date().toISOString()
        });
      } else {
        await updateDoc(docRef, {
          stock_quantity: newStock,
          updated_at: new Date().toISOString()
        });
      }

      // Log inventory adjustment
      const logCol = collection(firestore, 'inventory_logs');
      await addDoc(logCol, {
        product_id: productId,
        product_name: data.name,
        variant_id: variantId || null,
        change_quantity: newStock - prevStock,
        previous_stock: prevStock,
        new_stock: newStock,
        reason,
        changed_by: changedBy,
        created_at: new Date().toISOString()
      });

      return true;
    } catch (e) {
      console.error('Firestore updateStock error:', e);
      return false;
    }
  }

  static async getInventoryLogs(productId?: string): Promise<InventoryLog[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'inventory_logs');
      const snap = await getDocs(colRef);
      const list: InventoryLog[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (!productId || data.product_id === productId) {
          list.push({
            id: d.id,
            product_id: data.product_id,
            variant_id: data.variant_id || undefined,
            product_name: data.product_name || 'Product',
            variant_label: data.variant_label || undefined,
            change_quantity: data.change_quantity || 0,
            previous_stock: data.previous_stock || 0,
            new_stock: data.new_stock || 0,
            reason: data.reason || 'Adjustment',
            changed_by: data.changed_by || 'Admin',
            timestamp: data.created_at || new Date().toISOString()
          });
        }
      });
      return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (e) {
      console.warn('Firestore getInventoryLogs error:', e);
      return [];
    }
  }

  // ------------------------------------------
  // 5. BUSINESS SETTINGS
  // ------------------------------------------
  static async getSettings(): Promise<BusinessSettings | null> {
    if (!isFirebaseConfigured) return null;
    try {
      const docRef = doc(firestore, 'business_settings', 'store_config');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as BusinessSettings;
      }
      return null;
    } catch (err) {
      console.warn('Firestore getSettings error:', err);
      return null;
    }
  }

  static async saveSettings(settings: Partial<BusinessSettings>): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'business_settings', 'store_config');
      await setDoc(docRef, { ...settings, updated_at: new Date().toISOString() }, { merge: true });
      return true;
    } catch (err) {
      console.error('Firestore saveSettings error:', err);
      return false;
    }
  }

  // ------------------------------------------
  // 6. COUPONS
  // ------------------------------------------
  static async getCoupons(): Promise<Coupon[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'coupons');
      const snap = await getDocs(colRef);
      const items: Coupon[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (!data.is_deleted) {
          items.push({ id: d.id, ...data } as Coupon);
        }
      });
      return items;
    } catch (err) {
      console.warn('Firestore getCoupons error:', err);
      return [];
    }
  }

  static async saveCoupon(couponData: Partial<Coupon>): Promise<Coupon> {
    const id = couponData.id || `coup-${Date.now()}`;
    const payload = { ...couponData, id, is_deleted: couponData.is_deleted ?? false };
    const docRef = doc(firestore, 'coupons', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as Coupon;
  }

  static async deleteCoupon(id: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'coupons', id);
      await updateDoc(docRef, { is_deleted: true, updated_at: new Date().toISOString() });
      return true;
    } catch (e) {
      console.error('Firestore deleteCoupon error:', e);
      return false;
    }
  }

  // ------------------------------------------
  // 7. DELIVERY PINCODES
  // ------------------------------------------
  static async getDeliveryPincodes(): Promise<DeliveryPincode[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'delivery_pincodes');
      const snap = await getDocs(colRef);
      const items: DeliveryPincode[] = [];
      snap.forEach(d => {
        items.push({ id: d.id, ...d.data() } as DeliveryPincode);
      });
      return items;
    } catch (err) {
      console.warn('Firestore getDeliveryPincodes error:', err);
      return [];
    }
  }

  static async savePincode(pincodeData: Partial<DeliveryPincode>): Promise<DeliveryPincode> {
    const id = pincodeData.id || `pin-${pincodeData.pincode || Date.now()}`;
    const payload = { ...pincodeData, id };
    const docRef = doc(firestore, 'delivery_pincodes', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as DeliveryPincode;
  }

  static async deletePincode(id: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'delivery_pincodes', id);
      await deleteDoc(docRef);
      return true;
    } catch (e) {
      return false;
    }
  }

  // ------------------------------------------
  // 8. FAQS
  // ------------------------------------------
  static async getFAQs(): Promise<FAQItem[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'faqs');
      const snap = await getDocs(colRef);
      const items: FAQItem[] = [];
      snap.forEach(d => {
        items.push({ id: d.id, ...d.data() } as FAQItem);
      });
      return items.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    } catch (err) {
      console.warn('Firestore getFAQs error:', err);
      return [];
    }
  }

  static async saveFAQ(faqData: Partial<FAQItem>): Promise<FAQItem> {
    const id = faqData.id || `faq-${Date.now()}`;
    const payload = { ...faqData, id };
    const docRef = doc(firestore, 'faqs', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as FAQItem;
  }

  static async deleteFAQ(id: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'faqs', id);
      await deleteDoc(docRef);
      return true;
    } catch (e) {
      console.error('Firestore deleteFAQ error:', e);
      return false;
    }
  }

  // ------------------------------------------
  // 9. ORDERS
  // ------------------------------------------
  static async createOrder(orderData: Partial<Order>): Promise<{ success: boolean; orderId?: string; order?: Order }> {
    if (!isFirebaseConfigured) return { success: false };
    try {
      const colRef = collection(firestore, 'orders');
      const orderNumber = `VR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const rawDocData: any = {
        ...orderData,
        order_number: orderData.order_number || orderNumber,
        status: (orderData.status || 'ORDER_PLACED') as OrderStatus,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      // Recursively strip any undefined values that would cause Firestore addDoc to reject
      const docData = sanitizeForFirestore(rawDocData);
      const res = await addDoc(colRef, docData);
      const fullOrder = { id: res.id, ...docData } as Order;
      return { success: true, orderId: res.id, order: fullOrder };
    } catch (err) {
      console.error('Firestore createOrder error:', err);
      return { success: false };
    }
  }

  static async getOrders(): Promise<Order[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'orders');
      const snap = await getDocs(colRef);
      const items: Order[] = [];
      snap.forEach(d => {
        items.push({ id: d.id, ...d.data() } as Order);
      });
      return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } catch (err) {
      console.warn('Firestore getOrders error:', err);
      return [];
    }
  }

  static async getOrderById(id: string): Promise<Order | null> {
    if (!isFirebaseConfigured || !id) return null;
    try {
      // 1. Direct document ID query
      const docRef = doc(firestore, 'orders', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as Order;
      }
      // 2. Query by order_number (e.g. VR-2026-XXXX)
      const colRef = collection(firestore, 'orders');
      const q = query(colRef, where('order_number', '==', id));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        const d = qSnap.docs[0];
        return { id: d.id, ...d.data() } as Order;
      }
      return null;
    } catch (err) {
      console.warn('Firestore getOrderById error:', err);
      return null;
    }
  }

  static async getOrdersByUserId(userId: string): Promise<Order[]> {
    if (!isFirebaseConfigured || !userId) return [];
    try {
      const orders = await this.getOrders();
      return orders.filter(o => o.user_id === userId);
    } catch (err) {
      return [];
    }
  }

  static async updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'orders', orderId);
      await updateDoc(docRef, {
        status,
        updated_at: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.error('Firestore updateOrderStatus error:', err);
      return false;
    }
  }

  // ------------------------------------------
  // 10. REVIEWS
  // ------------------------------------------
  static async getReviews(productId?: string): Promise<ProductReview[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'reviews');
      const snap = await getDocs(colRef);
      const list: ProductReview[] = [];
      snap.forEach(d => {
        const data = d.data();
        if (!data.is_deleted) {
          if (!productId || data.product_id === productId) {
            list.push({ id: d.id, ...data } as ProductReview);
          }
        }
      });
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } catch (e) {
      console.warn('Firestore getReviews error:', e);
      return [];
    }
  }

  static async submitReview(reviewData: Partial<ProductReview>): Promise<ProductReview> {
    const id = reviewData.id || `rev-${Date.now()}`;
    const payload = {
      ...reviewData,
      id,
      status: (reviewData.status || 'PENDING') as ReviewStatus,
      is_deleted: false,
      created_at: new Date().toISOString()
    };
    const docRef = doc(firestore, 'reviews', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as ProductReview;
  }

  static async moderateReview(reviewId: string, newStatus: ReviewStatus): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'reviews', reviewId);
      await updateDoc(docRef, { status: newStatus });
      return true;
    } catch (e) {
      return false;
    }
  }

  // ------------------------------------------
  // 11. CUSTOMER SUPPORT
  // ------------------------------------------
  static async getSupportTickets(): Promise<SupportTicket[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'customer_support');
      const snap = await getDocs(colRef);
      const list: SupportTicket[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as SupportTicket);
      });
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } catch (e) {
      return [];
    }
  }

  static async createSupportTicket(ticketData: Partial<SupportTicket>): Promise<SupportTicket> {
    const id = ticketData.id || `ticket-${Date.now()}`;
    const payload = {
      ...ticketData,
      id,
      status: (ticketData.status || 'PENDING') as SupportStatus,
      created_at: new Date().toISOString()
    };
    const docRef = doc(firestore, 'customer_support', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as SupportTicket;
  }

  static async updateSupportTicket(id: string, status: SupportStatus, adminResponse?: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'customer_support', id);
      await updateDoc(docRef, {
        status,
        admin_response: adminResponse || null,
        updated_at: new Date().toISOString()
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  // ------------------------------------------
  // 12. ADDRESSES
  // ------------------------------------------
  static async getAddresses(userId: string): Promise<Address[]> {
    if (!isFirebaseConfigured || !userId) return [];
    try {
      const colRef = collection(firestore, 'addresses');
      const q = query(colRef, where('user_id', '==', userId));
      const snap = await getDocs(q);
      const list: Address[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as Address);
      });
      return list;
    } catch (e) {
      console.warn('Firestore getAddresses error:', e);
      return [];
    }
  }

  static async saveAddress(address: Partial<Address> & { user_id: string }): Promise<Address> {
    const id = address.id || `addr-${Date.now()}`;
    const payload = { ...address, id, created_at: new Date().toISOString() };
    const docRef = doc(firestore, 'addresses', id);
    await setDoc(docRef, payload, { merge: true });
    return payload as Address;
  }

  static async deleteAddress(id: string): Promise<boolean> {
    try {
      const docRef = doc(firestore, 'addresses', id);
      await deleteDoc(docRef);
      return true;
    } catch (e) {
      return false;
    }
  }

  // ------------------------------------------
  // 13. USER PROFILES / CUSTOMERS
  // ------------------------------------------
  static async syncUserProfile(profile: UserProfile): Promise<boolean> {
    if (!isFirebaseConfigured || !profile.id) return false;
    try {
      const docRef = doc(firestore, 'profiles', profile.id);
      await setDoc(docRef, { ...profile, updated_at: new Date().toISOString() }, { merge: true });
      return true;
    } catch (err) {
      console.error('Firestore syncUserProfile error:', err);
      return false;
    }
  }

  static async getCustomers(): Promise<UserProfile[]> {
    if (!isFirebaseConfigured) return [];
    try {
      const colRef = collection(firestore, 'profiles');
      const snap = await getDocs(colRef);
      const list: UserProfile[] = [];
      snap.forEach(d => {
        list.push({ id: d.id, ...d.data() } as UserProfile);
      });
      return list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    } catch (e) {
      console.warn('Firestore getCustomers error:', e);
      return [];
    }
  }

  // ------------------------------------------
  // 14. PAYMENTS & UPI QR
  // ------------------------------------------
  static async createPaymentRecord(payment: PaymentRecord): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'payments', payment.id);
      await setDoc(docRef, {
        ...payment,
        created_at: payment.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.error('Firestore createPaymentRecord error:', err);
      return false;
    }
  }

  static async getPaymentRecordById(id: string): Promise<PaymentRecord | null> {
    if (!isFirebaseConfigured) return null;
    try {
      const docRef = doc(firestore, 'payments', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as PaymentRecord;
      }
      return null;
    } catch (err) {
      console.warn('Firestore getPaymentRecordById error:', err);
      return null;
    }
  }

  static async getPaymentRecordByOrderId(orderId: string): Promise<PaymentRecord | null> {
    if (!isFirebaseConfigured) return null;
    try {
      const colRef = collection(firestore, 'payments');
      const q = query(colRef, where('order_id', '==', orderId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const d = snap.docs[0];
        return { id: d.id, ...d.data() } as PaymentRecord;
      }
      return null;
    } catch (err) {
      console.warn('Firestore getPaymentRecordByOrderId error:', err);
      return null;
    }
  }

  static async updatePaymentRecord(id: string, updates: Partial<PaymentRecord>): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'payments', id);
      await updateDoc(docRef, {
        ...updates,
        updated_at: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.error('Firestore updatePaymentRecord error:', err);
      return false;
    }
  }

  static async updateOrderPaymentStatus(
    orderId: string,
    paymentStatus: PaymentStatus | string,
    extraFields: Partial<Order> = {}
  ): Promise<boolean> {
    if (!isFirebaseConfigured) return false;
    try {
      const docRef = doc(firestore, 'orders', orderId);
      await updateDoc(docRef, {
        payment_status: paymentStatus,
        ...extraFields,
        updated_at: new Date().toISOString()
      });
      return true;
    } catch (err) {
      console.error('Firestore updateOrderPaymentStatus error:', err);
      return false;
    }
  }
}
