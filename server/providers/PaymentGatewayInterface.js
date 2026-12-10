/**
 * Payment Gateway Provider Base Interface
 * Every payment provider (Razorpay, Cashfree, Simulated) must implement these methods.
 */

export class PaymentGatewayInterface {
  /**
   * @param {Object} config Gateway configuration
   */
  constructor(config = {}) {
    this.config = config;
  }

  /**
   * Returns provider identifier ('RAZORPAY', 'CASHFREE', 'SIMULATED')
   * @returns {string}
   */
  getProviderName() {
    throw new Error('Not implemented');
  }

  /**
   * Returns operational mode ('TEST', 'LIVE', 'SIMULATED')
   * @returns {string}
   */
  getMode() {
    throw new Error('Not implemented');
  }

  /**
   * Whether the provider has valid credentials configured
   * @returns {boolean}
   */
  isConfigured() {
    throw new Error('Not implemented');
  }

  /**
   * Generates a dynamic UPI QR Code for the specific order
   * @param {Object} params
   * @returns {Promise<any>}
   */
  async createPaymentQr(params) {
    throw new Error('Not implemented');
  }

  /**
   * Generates a standard gateway order for Checkout SDK (UPI Intent, Cards, Netbanking)
   * @param {Object} params
   * @returns {Promise<any>}
   */
  async createStandardOrder(params) {
    throw new Error('Not implemented');
  }

  /**
   * Verifies payment signature returned by the client-side checkout
   * @param {Object} params
   * @returns {Promise<any>}
   */
  async verifyPaymentSignature(params) {
    throw new Error('Not implemented');
  }

  /**
   * Authoritatively checks payment status from gateway API
   * @param {string} gatewayQrId - Gateway QR ID
   * @param {string} [gatewayPaymentId] - Gateway Payment ID if available
   * @returns {Promise<{
   *   isPaid: boolean;
   *   status: 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED';
   *   gatewayPaymentId?: string;
   *   paidAmount?: number;
   *   paidAt?: string;
   *   failureReason?: string;
   *   rawResponse?: any;
   * }>}
   */
  async checkPaymentStatus(gatewayQrId, gatewayPaymentId) {
    throw new Error('Not implemented');
  }

  /**
   * Validates raw webhook signature
   * @param {Buffer|string} rawBody - Exact unparsed request body
   * @param {string} signature - Header signature
   * @returns {boolean}
   */
  verifyWebhookSignature(rawBody, signature) {
    throw new Error('Not implemented');
  }

  /**
   * Parses and normalizes webhook event payload
   * @param {Object} event - Decoded webhook JSON payload
   * @returns {{
   *   eventType: string;
   *   orderId?: string;
   *   orderNumber?: string;
   *   gatewayQrId?: string;
   *   gatewayPaymentId?: string;
   *   amount?: number;
   *   status: 'PAID' | 'FAILED' | 'PENDING' | 'IGNORED';
   *   failureReason?: string;
   *   timestamp?: string;
   * }}
   */
  parseWebhookEvent(event) {
    throw new Error('Not implemented');
  }
}
