import QRCode from 'qrcode';
import crypto from 'crypto';
import { PaymentGatewayInterface } from './PaymentGatewayInterface.js';

export class SimulatedProvider extends PaymentGatewayInterface {
  constructor(config = {}) {
    super(config);
    this.simulatedSecret = config.webhookSecret || 'simulated_dev_webhook_secret_key_12345';
    // In-memory store for simulation test states
    this.simulatedPayments = new Map();
  }

  getProviderName() {
    return 'SIMULATED';
  }

  isConfigured() {
    return true; // Always operational in development
  }

  getMode() {
    return 'SIMULATED';
  }

  assertNotProduction() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'Simulated payment adapter is strictly disabled in production environments. Please configure a live payment gateway.'
      );
    }
  }

  /**
   * Generates a development-only simulated dynamic UPI QR Code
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
    this.assertNotProduction();

    const simQrId = `sim_qr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const expiresAt = new Date(Date.now() + Math.max(5, expiryMinutes) * 60 * 1000).toISOString();
    
    // Standard NPCI UPI payload spec with clear simulated warning tag
    const upiIntentUrl = `upi://pay?pa=test.vijayrath@okhdfcbank&pn=VIJAYRATH+DELITE+TEST&am=${amount.toFixed(2)}&tr=${orderNumber}&cu=INR&tn=Test+Order+${orderNumber}`;

    // Generate real base64 PNG Data URL using the local qrcode package
    let qrImageUrl;
    try {
      qrImageUrl = await QRCode.toDataURL(upiIntentUrl, {
        width: 320,
        margin: 2,
        color: {
          dark: '#1C1917',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });
    } catch (err) {
      console.warn('QR Code generation fallback:', err);
      qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiIntentUrl)}`;
    }

    // Save state in simulator memory
    this.simulatedPayments.set(simQrId, {
      qrId: simQrId,
      orderId,
      orderNumber,
      amount,
      status: 'PENDING',
      expiresAt,
      createdAt: new Date().toISOString()
    });

    return {
      success: true,
      gatewayQrId: simQrId,
      qrImageUrl,
      upiIntentUrl,
      expiresAt,
      isSimulated: true,
      label: 'TEST MODE — NO REAL MONEY MOVES',
      rawResponse: {
        provider: 'SIMULATED',
        status: 'active',
        created_at: Math.floor(Date.now() / 1000)
      }
    };
  }

  /**
   * Generates a simulated Razorpay Order for testing Checkout SDK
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
    this.assertNotProduction();

    const simOrderId = `order_sim_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    this.simulatedPayments.set(simOrderId, {
      orderId,
      orderNumber,
      amount,
      status: 'CREATED',
      createdAt: new Date().toISOString()
    });

    return {
      success: true,
      razorpayOrderId: simOrderId,
      amount,
      currency: 'INR',
      receipt: orderNumber,
      status: 'created',
      keyId: 'rzp_test_simulated_dev_key',
      isSimulated: true,
      rawResponse: { id: simOrderId, amount: Math.round(amount * 100), currency: 'INR' }
    };
  }

  /**
   * Verifies simulated signature for development testing
   */
  async verifyPaymentSignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  }) {
    this.assertNotProduction();

    // In simulation mode, accept test signatures
    return {
      isValid: true,
      isCaptured: true,
      status: 'PAID',
      method: 'upi',
      vpa: 'testuser@okhdfcbank',
      paidAt: new Date().toISOString(),
      rawResponse: {
        id: razorpayPaymentId || `sim_pay_${Date.now()}`,
        status: 'captured',
        method: 'upi'
      }
    };
  }

  /**
   * Check status of simulated payment
   */
  async checkPaymentStatus(gatewayQrId, gatewayPaymentId) {
    this.assertNotProduction();

    const record = this.simulatedPayments.get(gatewayQrId);
    if (!record) {
      return {
        isPaid: false,
        status: 'PENDING'
      };
    }

    if (new Date(record.expiresAt).getTime() < Date.now()) {
      record.status = 'EXPIRED';
      return {
        isPaid: false,
        status: 'EXPIRED',
        failureReason: 'Simulation QR code expired.'
      };
    }

    if (record.status === 'PAID') {
      return {
        isPaid: true,
        status: 'PAID',
        gatewayPaymentId: record.paymentId || `sim_pay_${Date.now()}`,
        paidAmount: record.amount,
        paidAt: record.paidAt || new Date().toISOString()
      };
    }

    if (record.status === 'FAILED') {
      return {
        isPaid: false,
        status: 'FAILED',
        failureReason: record.failureReason || 'Simulated bank declined transaction.'
      };
    }

    return {
      isPaid: false,
      status: 'PENDING'
    };
  }

  /**
   * Simulate a bank payment trigger in development
   */
  simulatePaymentCompletion(gatewayQrId, outcome = 'SUCCESS', failureReason) {
    this.assertNotProduction();

    const record = this.simulatedPayments.get(gatewayQrId);
    if (!record) {
      throw new Error(`Simulation record not found for QR ID: ${gatewayQrId}`);
    }

    if (outcome === 'SUCCESS') {
      record.status = 'PAID';
      record.paymentId = `sim_pay_${Date.now()}`;
      record.paidAt = new Date().toISOString();
    } else {
      record.status = 'FAILED';
      record.failureReason = failureReason || 'Simulated user payment failed';
    }

    return record;
  }

  /**
   * Verify signature for simulated webhooks
   */
  verifyWebhookSignature(rawBody, signature) {
    this.assertNotProduction();
    if (!signature || !rawBody) return false;

    try {
      const expected = crypto
        .createHmac('sha256', this.simulatedSecret)
        .update(rawBody)
        .digest('hex');

      const sigBuffer = Buffer.from(signature, 'utf8');
      const expectedBuffer = Buffer.from(expected, 'utf8');

      if (sigBuffer.length !== expectedBuffer.length) return false;
      return crypto.timingSafeEqual(sigBuffer, expectedBuffer);
    } catch {
      return false;
    }
  }

  /**
   * Parse simulated webhook event
   */
  parseWebhookEvent(event) {
    this.assertNotProduction();

    return {
      eventType: event.event || 'simulated.payment.captured',
      orderId: event.order_id,
      orderNumber: event.order_number,
      gatewayQrId: event.qr_id,
      gatewayPaymentId: event.payment_id || `sim_pay_${Date.now()}`,
      amount: event.amount,
      status: event.status === 'PAID' ? 'PAID' : 'FAILED',
      failureReason: event.failure_reason,
      timestamp: event.timestamp || new Date().toISOString()
    };
  }
}
