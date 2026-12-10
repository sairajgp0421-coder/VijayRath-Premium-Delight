import { PaymentProvider, PaymentStatus } from '../types';

export interface PaymentConfigResponse {
  success: boolean;
  provider: PaymentProvider;
  is_configured: boolean;
  mode: 'TEST' | 'LIVE' | 'SIMULATED';
  is_simulated: boolean;
  currency: string;
  message: string;
}

export interface CreateQrRequest {
  customer: {
    full_name: string;
    phone: string;
    email?: string;
  };
  address: {
    full_name?: string;
    phone?: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    product_id: string;
    variant_id?: string;
    product_name?: string;
    product_image?: string;
    weight_label?: string;
    unit_price: number;
    quantity: number;
  }>;
  couponCode?: string;
  redeemedPoints?: number;
  userId?: string;
  notes?: string;
  existingOrderId?: string;
}

export interface CreateQrResponse {
  success: boolean;
  order_id: string;
  order_number: string;
  payment_id: string;
  gateway_qr_id: string;
  provider: PaymentProvider;
  mode: 'TEST' | 'LIVE' | 'SIMULATED';
  is_simulated: boolean;
  label?: string;
  amount: number;
  currency: string;
  qr_image_url: string;
  upi_intent_url: string;
  expires_at: string;
  status: PaymentStatus;
  error?: string;
  setupRequired?: boolean;
}

export interface CreateRazorpayOrderRequest extends CreateQrRequest {}

export interface CreateRazorpayOrderResponse {
  success: boolean;
  order_id: string;
  order_number: string;
  payment_id: string;
  razorpay_order_id: string;
  key_id: string;
  provider: PaymentProvider;
  mode: 'TEST' | 'LIVE' | 'SIMULATED';
  is_simulated: boolean;
  amount: number;
  amount_in_paise: number;
  currency: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
  };
  error?: string;
  setupRequired?: boolean;
}

export interface VerifySignatureRequest {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface VerifySignatureResponse {
  success: boolean;
  verified: boolean;
  order_id: string;
  order_number: string;
  status: PaymentStatus;
  method?: string;
  verified_at?: string;
  error?: string;
}

export interface PaymentStatusResponse {
  success: boolean;
  order_id: string;
  order_number?: string;
  is_paid: boolean;
  status: PaymentStatus;
  verified_at?: string;
  message?: string;
  error?: string;
}

const CONFIGURED_API_ORIGIN = ((import.meta as any).env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
const API_BASE = `${CONFIGURED_API_ORIGIN}/api/payment`;

export const PaymentAPI = {
  /**
   * Fetch current payment gateway configuration and operational mode
   */
  async getConfig(): Promise<PaymentConfigResponse> {
    try {
      const res = await fetch(`${API_BASE}/config`);
      if (!res.ok) {
        throw new Error(`Config error HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err: any) {
      console.warn('Failed to fetch payment config:', err);
      return {
        success: false,
        provider: 'SIMULATED',
        is_configured: false,
        mode: 'SIMULATED',
        is_simulated: true,
        currency: 'INR',
        message: 'Could not connect to payment server. Check connection.'
      };
    }
  },

  /**
   * Request dynamic UPI QR code with server-validated recalculation
   */
  async createPaymentQr(payload: CreateQrRequest): Promise<CreateQrResponse> {
    const res = await fetch(`${API_BASE}/create-qr`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to generate dynamic UPI QR code.');
    }

    return data;
  },

  /**
   * Create authoritative Razorpay Standard Order for Checkout SDK (UPI Intent & multi-methods)
   */
  async createRazorpayOrder(payload: CreateRazorpayOrderRequest): Promise<CreateRazorpayOrderResponse> {
    const res = await fetch(`${API_BASE}/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Failed to create Razorpay checkout order.');
    }

    return data;
  },

  /**
   * Cryptographically verify Razorpay Payment Signature on server
   * NEVER trust client-side success callback alone!
   */
  async verifyPaymentSignature(payload: VerifySignatureRequest): Promise<VerifySignatureResponse> {
    const res = await fetch(`${API_BASE}/verify-signature`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Cryptographic payment verification failed.');
    }

    return data;
  },

  /**
   * Authoritatively query payment verification status
   */
  async checkPaymentStatus(orderId: string): Promise<PaymentStatusResponse> {
    const res = await fetch(`${API_BASE}/status/${encodeURIComponent(orderId)}`);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to check payment status.');
    }
    return data;
  },

  /**
   * DEV ONLY: Simulate a bank payment approval or failure
   */
  async simulatePayment(orderId: string, outcome: 'SUCCESS' | 'FAILURE' = 'SUCCESS'): Promise<any> {
    const res = await fetch(`${API_BASE}/simulate-completion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ orderId, outcome })
    });
    return await res.json();
  }
};
