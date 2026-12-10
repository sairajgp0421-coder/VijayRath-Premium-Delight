import crypto from 'crypto';
import { PaymentGatewayInterface } from './PaymentGatewayInterface.js';

export class RazorpayProvider extends PaymentGatewayInterface {
  constructor(config = {}) {
    super(config);
    this.keyId = config.keyId || process.env.RAZORPAY_KEY_ID || '';
    this.keySecret = config.keySecret || process.env.RAZORPAY_KEY_SECRET || '';
    this.webhookSecret = config.webhookSecret || process.env.RAZORPAY_WEBHOOK_SECRET || '';
    this.apiBase = 'https://api.razorpay.com/v1';
  }

  getProviderName() {
    return 'RAZORPAY';
  }

  isConfigured() {
    return Boolean(
      this.keyId &&
      this.keySecret &&
      !this.keyId.includes('your-') &&
      !this.keySecret.includes('your-') &&
      !this.keyId.includes('placeholder') &&
      !this.keySecret.includes('placeholder')
    );
  }

  getMode() {
    if (!this.isConfigured()) return 'UNCONFIGURED';
    return this.keyId.startsWith('rzp_test_') ? 'TEST' : 'LIVE';
  }

  getAuthHeader() {
    const credentials = Buffer.from(`${this.keyId}:${this.keySecret}`).toString('base64');
    return `Basic ${credentials}`;
  }

  /**
   * Request dynamic UPI QR code from Razorpay
   */
  async createPaymentQr({
    orderId,
    orderNumber,
    amount,
    customerName,
    customerPhone,
    customerEmail,
    expiryMinutes = 12
  }) {
    if (!this.isConfigured()) {
      throw new Error(
        'Razorpay credentials are not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.'
      );
    }

    const expiryTimestamp = Math.floor(Date.now() / 1000) + Math.max(5, expiryMinutes) * 60;
    const amountInPaise = Math.round(amount * 100);

    const payload = {
      type: 'upi_qr',
      name: `VijayRath Order ${orderNumber}`,
      usage: 'single_use',
      fixed_amount: true,
      payment_amount: amountInPaise,
      description: `Payment for VijayRath Order ${orderNumber}`,
      close_by: expiryTimestamp,
      notes: {
        order_id: String(orderId),
        order_number: String(orderNumber),
        customer_phone: String(customerPhone || ''),
        customer_email: String(customerEmail || '')
      }
    };

    const response = await fetch(`${this.apiBase}/payments/qr_codes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getAuthHeader()
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Razorpay QR creation failed:', data);
      throw new Error(
        data?.error?.description || 'Failed to generate dynamic UPI QR code via Razorpay.'
      );
    }

    // Razorpay returns image_url (e.g. SVG/PNG QR) and id
    const expiresAt = new Date(data.close_by * 1000).toISOString();

    return {
      success: true,
      gatewayQrId: data.id,
      qrImageUrl: data.image_url,
      upiIntentUrl: data.qr_code_url || `upi://pay?pa=vijayrath@icici&pn=Vijayrath+Delite&am=${amount}&tr=${data.id}&cu=INR`,
      expiresAt,
      rawResponse: {
        id: data.id,
        status: data.status,
        close_by: data.close_by
      }
    };
  }

  /**
   * Request standard Razorpay Order for Checkout SDK (UPI Intent & multi-instrument checkout)
   */
  async createStandardOrder({
    orderId,
    orderNumber,
    amount,
    customerName,
    customerPhone,
    customerEmail,
    notes = {}
  }) {
    if (!this.isConfigured()) {
      throw new Error(
        'Razorpay credentials are not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.'
      );
    }

    const amountInPaise = Math.round(amount * 100);

    const payload = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: String(orderNumber || orderId).substring(0, 40),
      notes: {
        order_id: String(orderId),
        order_number: String(orderNumber),
        customer_name: String(customerName || ''),
        customer_phone: String(customerPhone || ''),
        customer_email: String(customerEmail || ''),
        ...notes
      }
    };

    const response = await fetch(`${this.apiBase}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getAuthHeader()
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Razorpay order creation failed:', data);
      throw new Error(
        data?.error?.description || 'Failed to create Razorpay Order for checkout.'
      );
    }

    return {
      success: true,
      razorpayOrderId: data.id,
      amount: data.amount / 100,
      currency: data.currency,
      receipt: data.receipt,
      status: data.status,
      keyId: this.keyId,
      rawResponse: data
    };
  }

  /**
   * Cryptographic verification of payment signature returned by Checkout SDK
   * Computes HMAC-SHA256(razorpay_order_id + "|" + razorpay_payment_id, keySecret)
   */
  async verifyPaymentSignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  }) {
    if (!this.isConfigured()) {
      throw new Error('Razorpay credentials not configured.');
    }
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return { isValid: false, error: 'Missing required signature verification parameters.' };
    }

    try {
      const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expectedSignature = crypto
        .createHmac('sha256', this.keySecret)
        .update(payload)
        .digest('hex');

      const sigBuffer = Buffer.from(razorpaySignature, 'utf8');
      const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

      if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
        console.warn('[Razorpay] Signature mismatch for payment ID:', razorpayPaymentId);
        return { isValid: false, error: 'Cryptographic signature mismatch.' };
      }

      // Check payment status on Razorpay API directly
      const paymentRes = await fetch(`${this.apiBase}/payments/${razorpayPaymentId}`, {
        headers: { Authorization: this.getAuthHeader() }
      });

      if (!paymentRes.ok) {
        return { isValid: true, isCaptured: false, status: 'AUTHORIZED' };
      }

      const payData = await paymentRes.json();
      const isPaid = payData.status === 'captured';

      return {
        isValid: true,
        isCaptured: isPaid,
        status: isPaid ? 'PAID' : payData.status.toUpperCase(),
        amount: (payData.amount || 0) / 100,
        currency: payData.currency,
        method: payData.method, // 'upi', 'card', 'netbanking', 'wallet'
        vpa: payData.vpa, // e.g. customer@okhdfcbank
        bank: payData.bank,
        wallet: payData.wallet,
        paidAt: payData.created_at ? new Date(payData.created_at * 1000).toISOString() : new Date().toISOString(),
        rawResponse: payData
      };
    } catch (err) {
      console.error('Signature verification exception:', err);
      return { isValid: false, error: err.message };
    }
  }

  /**
   * Check payment status by querying Razorpay API for the QR code
   */
  async checkPaymentStatus(gatewayQrId, gatewayPaymentId) {
    if (!this.isConfigured()) {
      throw new Error('Razorpay credentials not configured.');
    }

    try {
      // 1. If we have a payment ID, query payment directly
      if (gatewayPaymentId) {
        const paymentRes = await fetch(`${this.apiBase}/payments/${gatewayPaymentId}`, {
          headers: { Authorization: this.getAuthHeader() }
        });
        if (paymentRes.ok) {
          const payData = await paymentRes.json();
          const isPaid = payData.status === 'captured';
          return {
            isPaid,
            status: isPaid ? 'PAID' : payData.status === 'failed' ? 'FAILED' : 'PENDING',
            gatewayPaymentId: payData.id,
            paidAmount: (payData.amount || 0) / 100,
            paidAt: payData.created_at ? new Date(payData.created_at * 1000).toISOString() : undefined,
            failureReason: payData.error_description || undefined,
            rawResponse: payData
          };
        }
      }

      // 2. Query payments received against this QR code
      const qrPaymentsRes = await fetch(`${this.apiBase}/payments/qr_codes/${gatewayQrId}/payments`, {
        headers: { Authorization: this.getAuthHeader() }
      });

      if (qrPaymentsRes.ok) {
        const paymentsData = await qrPaymentsRes.json();
        const paymentsList = paymentsData.items || [];
        
        // Find successful captured payment
        const successful = paymentsList.find(p => p.status === 'captured');
        if (successful) {
          return {
            isPaid: true,
            status: 'PAID',
            gatewayPaymentId: successful.id,
            paidAmount: (successful.amount || 0) / 100,
            paidAt: successful.created_at ? new Date(successful.created_at * 1000).toISOString() : new Date().toISOString(),
            rawResponse: successful
          };
        }

        // Check if QR expired or failed
        const qrDetailsRes = await fetch(`${this.apiBase}/payments/qr_codes/${gatewayQrId}`, {
          headers: { Authorization: this.getAuthHeader() }
        });

        if (qrDetailsRes.ok) {
          const qrData = await qrDetailsRes.json();
          const isExpired = qrData.status === 'closed' || (qrData.close_by && qrData.close_by * 1000 < Date.now());
          if (isExpired) {
            return {
              isPaid: false,
              status: 'EXPIRED',
              failureReason: 'UPI QR code has expired without receiving payment.',
              rawResponse: qrData
            };
          }
        }
      }

      return {
        isPaid: false,
        status: 'PENDING'
      };
    } catch (err) {
      console.error('Razorpay checkPaymentStatus error:', err);
      return {
        isPaid: false,
        status: 'PENDING',
        failureReason: err.message
      };
    }
  }

  /**
   * Verify Razorpay HMAC-SHA256 webhook signature
   * Uses timingSafeEqual to avoid timing attacks
   */
  verifyWebhookSignature(rawBody, signature) {
    if (!this.webhookSecret) {
      console.warn('Cannot verify Razorpay webhook signature: RAZORPAY_WEBHOOK_SECRET is empty.');
      return false;
    }
    if (!signature || !rawBody) return false;

    try {
      const expectedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(rawBody)
        .digest('hex');

      const sigBuffer = Buffer.from(signature, 'utf8');
      const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

      if (sigBuffer.length !== expectedBuffer.length) {
        return false;
      }

      return crypto.timingSafeEqual(sigBuffer, expectedBuffer);
    } catch (e) {
      console.error('Webhook signature verification exception:', e);
      return false;
    }
  }

  /**
   * Parse Razorpay webhook event
   */
  parseWebhookEvent(event) {
    const eventType = event.event;

    // Razorpay qr_code.credited
    if (eventType === 'qr_code.credited') {
      const qrEntity = event.payload?.qr_code?.entity || {};
      const paymentEntity = event.payload?.payment?.entity || {};
      const notes = qrEntity.notes || paymentEntity.notes || {};

      return {
        eventType,
        orderId: notes.order_id,
        orderNumber: notes.order_number,
        gatewayQrId: qrEntity.id,
        gatewayPaymentId: paymentEntity.id,
        amount: paymentEntity.amount ? paymentEntity.amount / 100 : undefined,
        status: 'PAID',
        timestamp: paymentEntity.created_at
          ? new Date(paymentEntity.created_at * 1000).toISOString()
          : new Date().toISOString()
      };
    }

    // payment.captured
    if (eventType === 'payment.captured') {
      const paymentEntity = event.payload?.payment?.entity || {};
      const notes = paymentEntity.notes || {};

      return {
        eventType,
        orderId: notes.order_id,
        orderNumber: notes.order_number,
        gatewayPaymentId: paymentEntity.id,
        amount: paymentEntity.amount ? paymentEntity.amount / 100 : undefined,
        status: 'PAID',
        timestamp: paymentEntity.created_at
          ? new Date(paymentEntity.created_at * 1000).toISOString()
          : new Date().toISOString()
      };
    }

    // payment.failed
    if (eventType === 'payment.failed') {
      const paymentEntity = event.payload?.payment?.entity || {};
      const notes = paymentEntity.notes || {};

      return {
        eventType,
        orderId: notes.order_id,
        orderNumber: notes.order_number,
        gatewayPaymentId: paymentEntity.id,
        status: 'FAILED',
        failureReason: paymentEntity.error_description || 'Payment failed at customer bank.',
        timestamp: new Date().toISOString()
      };
    }

    return {
      eventType,
      status: 'IGNORED'
    };
  }
}
