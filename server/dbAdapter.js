import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let firestore = null;
let isInitialized = false;

// Attempt to initialize Firebase Admin with service account (file or env JSON for serverless/Vercel)
try {
  const serviceAccountPath = path.resolve(__dirname, '../firebase-service-account.json');
  let serviceAccount = null;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    if (serviceAccount?.private_key && typeof serviceAccount.private_key === 'string') {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }
  } else if (fs.existsSync(serviceAccountPath)) {
    serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
  }

  if (serviceAccount) {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
    }
    firestore = admin.firestore();
    isInitialized = true;
    console.log('[Server DB] Firebase Admin successfully initialized for project:', serviceAccount.project_id);
  } else {
    console.warn('[Server DB] firebase-service-account.json / FIREBASE_SERVICE_ACCOUNT_JSON not found; server will use local fallback store.');
  }
} catch (e) {
  console.warn('[Server DB] Firebase Admin initialization failed:', e.message);
}

// In-memory fallback stores if Firestore is not reachable
const localStore = {
  orders: new Map(),
  payments: new Map(),
  auditLogs: [],
  notifications: []
};

function sanitizeFirestoreData(data) {
  if (!data || typeof data !== 'object') return data;
  return JSON.parse(JSON.stringify(data, (key, value) => (value === undefined ? null : value)));
}

export const ServerDB = {
  isFirestore() {
    return isInitialized && firestore !== null;
  },

  /**
   * Get authoritative product from Firestore
   */
  async getProduct(productId) {
    if (this.isFirestore()) {
      try {
        const snap = await firestore.collection('products').doc(productId).get();
        if (snap.exists) {
          return { id: snap.id, ...snap.data() };
        }
      } catch (err) {
        console.warn(`[Server DB] Failed to fetch product ${productId}:`, err.message);
      }
    }
    return null;
  },

  /**
   * Get authoritative coupon by code
   */
  async getCoupon(code) {
    if (!code) return null;
    const cleanCode = code.trim().toUpperCase();
    if (this.isFirestore()) {
      try {
        const snap = await firestore
          .collection('coupons')
          .where('code', '==', cleanCode)
          .where('is_active', '==', true)
          .limit(1)
          .get();
        if (!snap.empty) {
          const doc = snap.docs[0];
          return { id: doc.id, ...doc.data() };
        }
      } catch (err) {
        console.warn(`[Server DB] Failed to fetch coupon ${code}:`, err.message);
      }
    }
    return null;
  },

  /**
   * Get pincode delivery rules
   */
  async getPincode(pincode) {
    if (!pincode) return null;
    if (this.isFirestore()) {
      try {
        const snap = await firestore
          .collection('delivery_pincodes')
          .where('pincode', '==', pincode.trim())
          .limit(1)
          .get();
        if (!snap.empty) {
          const doc = snap.docs[0];
          return { id: doc.id, ...doc.data() };
        }
      } catch (err) {
        console.warn(`[Server DB] Failed to fetch pincode ${pincode}:`, err.message);
      }
    }
    return null;
  },

  /**
   * Create an authoritative pending order
   */
  async createOrder(orderData) {
    const orderNumber = `VR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const fullOrder = {
      ...orderData,
      order_number: orderData.order_number || orderNumber,
      status: orderData.status || 'ORDER_PLACED',
      payment_method: orderData.payment_method || 'UPI_QR',
      payment_status: orderData.payment_status || 'PENDING',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (this.isFirestore()) {
      try {
        const cleanData = sanitizeFirestoreData(fullOrder);
        const docRef = await firestore.collection('orders').add(cleanData);
        fullOrder.id = docRef.id;
        localStore.orders.set(docRef.id, fullOrder);
        return fullOrder;
      } catch (err) {
        console.error('[Server DB] Firestore createOrder error:', err);
      }
    }

    // Local fallback
    const id = `ord_local_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    fullOrder.id = id;
    localStore.orders.set(id, fullOrder);
    return fullOrder;
  },

  /**
   * Retrieve order by ID
   */
  async getOrder(orderId) {
    if (!orderId) return null;
    if (this.isFirestore()) {
      try {
        const snap = await firestore.collection('orders').doc(orderId).get();
        if (snap.exists) {
          return { id: snap.id, ...snap.data() };
        }
      } catch (err) {
        console.warn(`[Server DB] Failed to get order ${orderId}:`, err.message);
      }
    }
    return localStore.orders.get(orderId) || null;
  },

  /**
   * Update order status and payment information
   */
  async updateOrder(orderId, updateData) {
    if (!orderId) return false;
    const updates = {
      ...updateData,
      updated_at: new Date().toISOString()
    };

    let firestoreSuccess = false;
    if (this.isFirestore()) {
      try {
        const cleanUpdates = sanitizeFirestoreData(updates);
        await firestore.collection('orders').doc(orderId).set(cleanUpdates, { merge: true });
        firestoreSuccess = true;
      } catch (err) {
        console.error(`[Server DB] Error updating order ${orderId}:`, err);
      }
    }

    const local = localStore.orders.get(orderId);
    if (local) {
      Object.assign(local, updates);
      return true;
    }
    return firestoreSuccess;
  },

  /**
   * Create a payment record linking the gateway attempt to the order
   */
  async createPayment(paymentData) {
    const fullPayment = {
      ...paymentData,
      created_at: paymentData.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (this.isFirestore()) {
      try {
        const cleanPayment = sanitizeFirestoreData(fullPayment);
        await firestore.collection('payments').doc(paymentData.id).set(cleanPayment);
      } catch (err) {
        console.error('[Server DB] Firestore createPayment error:', err);
      }
    }

    localStore.payments.set(paymentData.id, fullPayment);
    return fullPayment;
  },

  /**
   * Get payment record by payment attempt ID
   */
  async getPayment(paymentId) {
    if (!paymentId) return null;
    if (this.isFirestore()) {
      try {
        const snap = await firestore.collection('payments').doc(paymentId).get();
        if (snap.exists) {
          return { id: snap.id, ...snap.data() };
        }
      } catch (err) {
        console.warn(`[Server DB] Error fetching payment ${paymentId}:`, err.message);
      }
    }
    return localStore.payments.get(paymentId) || null;
  },

  /**
   * Get payment record by order ID
   */
  async getPaymentByOrderId(orderId) {
    if (!orderId) return null;
    if (this.isFirestore()) {
      try {
        const snap = await firestore
          .collection('payments')
          .where('order_id', '==', orderId)
          .get();
        if (!snap.empty) {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
          return list[0];
        }
      } catch (err) {
        console.warn(`[Server DB] Error fetching payment for order ${orderId}:`, err.message);
      }
    }

    for (const p of localStore.payments.values()) {
      if (p.order_id === orderId) return p;
    }
    return null;
  },

  /**
   * Update payment record
   */
  async updatePayment(paymentId, updateData) {
    if (!paymentId) return false;
    const updates = {
      ...updateData,
      updated_at: new Date().toISOString()
    };

    if (this.isFirestore()) {
      try {
        await firestore.collection('payments').doc(paymentId).update(updates);
        return true;
      } catch (err) {
        console.error(`[Server DB] Error updating payment ${paymentId}:`, err);
      }
    }

    const local = localStore.payments.get(paymentId);
    if (local) {
      Object.assign(local, updates);
      return true;
    }
    return false;
  },

  /**
   * Atomic payment success update: idempotent confirmation
   */
  async markPaymentSuccessful({
    orderId,
    paymentId,
    gatewayPaymentId,
    gatewayOrderId,
    gatewayQrId,
    amount,
    provider = 'RAZORPAY',
    method = 'upi',
    paidAt
  }) {
    const order = await this.getOrder(orderId);
    if (!order) {
      console.warn(`[Server DB] Cannot mark payment success: Order ${orderId} not found`);
      return false;
    }

    // Idempotency: If already paid, do not re-apply loyalty points or re-trigger actions
    if (order.payment_status === 'PAID') {
      console.log(`[Server DB] Order ${orderId} already marked PAID. Idempotent skip.`);
      return true;
    }

    const verifiedTimestamp = paidAt || new Date().toISOString();

    // 1. Update Order
    const orderUpdates = {
      payment_status: 'PAID',
      status: 'CONFIRMED',
      gateway_payment_id: gatewayPaymentId || order.gateway_payment_id,
      gateway_order_id: gatewayOrderId || order.gateway_order_id,
      gateway_qr_id: gatewayQrId || order.gateway_qr_id,
      payment_method: method ? `Razorpay ${method.toUpperCase()}` : (order.payment_method || 'Online Payment'),
      payment_verified_at: verifiedTimestamp,
      payment_provider: provider
    };

    await this.updateOrder(orderId, orderUpdates);

    // 2. Update Payment Record if exists
    const targetPayment = paymentId ? await this.getPayment(paymentId) : await this.getPaymentByOrderId(orderId);
    if (targetPayment) {
      await this.updatePayment(targetPayment.id, {
        status: 'PAID',
        gateway_payment_id: gatewayPaymentId,
        gateway_order_id: gatewayOrderId || targetPayment.gateway_order_id,
        verified_at: verifiedTimestamp
      });
    }

    // 3. Create Audit Log
    if (this.isFirestore()) {
      try {
        await firestore.collection('audit_logs').add({
          user_name: 'Payment Gateway',
          action: 'PAYMENT_VERIFIED_SUCCESS',
          target_entity: 'Order',
          target_id: orderId,
          new_value: JSON.stringify({
            order_number: order.order_number,
            amount: amount || order.total_amount,
            gatewayPaymentId,
            provider
          }),
          timestamp: verifiedTimestamp
        });

        // Notifications
        await firestore.collection('notifications').add({
          recipient_type: 'ADMIN',
          title: `UPI Payment Confirmed #${order.order_number}`,
          message: `Received ₹${amount || order.total_amount} via UPI QR for Order #${order.order_number}`,
          type: 'ORDER',
          link: `/admin/orders`,
          read: false,
          created_at: verifiedTimestamp
        });

        if (order.user_id) {
          await firestore.collection('notifications').add({
            recipient_type: 'CUSTOMER',
            recipient_user_id: order.user_id,
            title: `Payment Received! Order #${order.order_number}`,
            message: `Your payment of ₹${amount || order.total_amount} was successfully verified via UPI. We are preparing your order!`,
            type: 'ORDER',
            link: `/user/orders/${order.id}`,
            read: false,
            created_at: verifiedTimestamp
          });
        }
      } catch (err) {
        console.warn('[Server DB] Audit/Notification log warning:', err.message);
      }
    }

    console.log(`[Server DB] Successfully marked order ${order.order_number} (${orderId}) as PAID.`);
    return true;
  }
};
