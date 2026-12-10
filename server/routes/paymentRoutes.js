import express from 'express';
import { getActiveProvider } from '../providers/index.js';
import { ServerDB } from '../dbAdapter.js';
import { validateAndRecalculateOrder } from '../orderValidator.js';

export const paymentRouter = express.Router();

/**
 * 1. GET /api/payment/config
 * Returns current payment gateway status, mode, and capabilities without leaking secrets.
 */
paymentRouter.get('/config', (req, res) => {
  const provider = getActiveProvider();
  const providerName = provider.getProviderName();
  const isConfigured = provider.isConfigured();
  const mode = provider.getMode();

  return res.json({
    success: true,
    provider: providerName,
    is_configured: isConfigured,
    mode: mode,
    is_simulated: mode === 'SIMULATED',
    currency: 'INR',
    message: isConfigured
      ? `Payment gateway active in ${mode} mode (${providerName}).`
      : 'Payment gateway account pending configuration. Development simulation adapter available.'
  });
});

/**
 * 2. POST /api/payment/create-order
 * Creates authoritative Razorpay Standard Order for Checkout SDK (UPI Intent, Cards, Netbanking)
 * Server recalculates and locks cart prices and quantities to prevent client tampering.
 */
paymentRouter.post('/create-order', async (req, res) => {
  try {
    const provider = getActiveProvider();

    if (!provider.isConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Payment gateway credentials are not yet configured on this server.',
        setupRequired: true
      });
    }

    // Authoritative Server-side validation of cart & amounts
    const validatedData = await validateAndRecalculateOrder(req.body);

    const { existingOrderId } = req.body;
    let order = null;

    // Reuse existing pending order if retrying payment, avoiding duplicate orders
    if (existingOrderId) {
      const existing = await ServerDB.getOrder(existingOrderId);
      if (existing && existing.payment_status !== 'PAID') {
        order = existing;
        console.log(`[Payment Route] Reusing existing pending order ${order.order_number} for retry.`);
      }
    }

    // If no existing pending order, create a fresh one
    if (!order) {
      order = await ServerDB.createOrder({
        user_id: validatedData.userId,
        customer_name: validatedData.customer.name,
        customer_email: validatedData.customer.email,
        customer_phone: validatedData.customer.phone,
        shipping_address: validatedData.address,
        subtotal: validatedData.verifiedSubtotal,
        coupon_code: validatedData.appliedCouponCode,
        discount_amount: validatedData.verifiedDiscount,
        reward_points_redeemed: validatedData.verifiedPointsDiscount,
        reward_points_earned: validatedData.pointsEarned,
        shipping_fee: validatedData.verifiedShipping,
        tax_amount: 0,
        total_amount: validatedData.verifiedTotal,
        status: 'ORDER_PLACED',
        payment_method: 'RAZORPAY_UPI_INTENT',
        payment_status: 'PENDING',
        notes: validatedData.notes,
        items: validatedData.verifiedOrderItems
      });
    }

    // Generate Razorpay Order via active provider
    const rzpOrder = await provider.createStandardOrder({
      orderId: order.id,
      orderNumber: order.order_number,
      amount: validatedData.verifiedTotal,
      customerName: validatedData.customer.name,
      customerPhone: validatedData.customer.phone,
      customerEmail: validatedData.customer.email,
      notes: {
        order_id: order.id,
        order_number: order.order_number
      }
    });

    const paymentAttemptId = `pay_att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Store payment attempt record
    await ServerDB.createPayment({
      id: paymentAttemptId,
      order_id: order.id,
      order_number: order.order_number,
      provider: provider.getProviderName(),
      mode: provider.getMode(),
      status: 'PENDING',
      amount: validatedData.verifiedTotal,
      currency: 'INR',
      gateway_order_id: rzpOrder.razorpayOrderId,
      customer_phone: validatedData.customer.phone,
      customer_email: validatedData.customer.email
    });

    // Link payment info back to the order
    await ServerDB.updateOrder(order.id, {
      payment_attempt_id: paymentAttemptId,
      payment_provider: provider.getProviderName(),
      gateway_order_id: rzpOrder.razorpayOrderId,
      payment_status: 'PENDING'
    });

    return res.json({
      success: true,
      order_id: order.id,
      order_number: order.order_number,
      payment_id: paymentAttemptId,
      razorpay_order_id: rzpOrder.razorpayOrderId,
      key_id: rzpOrder.keyId || process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '',
      provider: provider.getProviderName(),
      mode: provider.getMode(),
      is_simulated: provider.getMode() === 'SIMULATED',
      amount: validatedData.verifiedTotal,
      amount_in_paise: Math.round(validatedData.verifiedTotal * 100),
      currency: 'INR',
      customer: {
        name: validatedData.customer.name,
        phone: validatedData.customer.phone,
        email: validatedData.customer.email
      }
    });
  } catch (err) {
    console.error('[Payment Route] /create-order error:', err);
    return res.status(400).json({
      success: false,
      error: err.message || 'Failed to initiate Razorpay order.'
    });
  }
});

/**
 * 3. POST /api/payment/create-qr
 * Creates dynamic UPI QR Code after trusted server recalculation of cart and order.
 */
paymentRouter.post('/create-qr', async (req, res) => {
  try {
    const provider = getActiveProvider();

    // Check if gateway is usable
    if (!provider.isConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Payment gateway credentials are not yet configured on this server.',
        setupRequired: true
      });
    }

    // Authoritative Server-side validation of cart & amounts
    const validatedData = await validateAndRecalculateOrder(req.body);

    const { existingOrderId } = req.body;
    let order = null;

    // Reuse existing pending order if retrying payment, avoiding duplicate orders
    if (existingOrderId) {
      const existing = await ServerDB.getOrder(existingOrderId);
      if (existing && existing.payment_status !== 'PAID') {
        order = existing;
        console.log(`[Payment Route] Reusing existing pending order ${order.order_number} for retry.`);
      }
    }

    // If no existing pending order, create a fresh one
    if (!order) {
      order = await ServerDB.createOrder({
        user_id: validatedData.userId,
        customer_name: validatedData.customer.name,
        customer_email: validatedData.customer.email,
        customer_phone: validatedData.customer.phone,
        shipping_address: validatedData.address,
        subtotal: validatedData.verifiedSubtotal,
        coupon_code: validatedData.appliedCouponCode,
        discount_amount: validatedData.verifiedDiscount,
        reward_points_redeemed: validatedData.verifiedPointsDiscount,
        reward_points_earned: validatedData.pointsEarned,
        shipping_fee: validatedData.verifiedShipping,
        tax_amount: 0,
        total_amount: validatedData.verifiedTotal,
        status: 'ORDER_PLACED',
        payment_method: 'UPI_QR',
        payment_status: 'PENDING',
        notes: validatedData.notes,
        items: validatedData.verifiedOrderItems
      });
    }

    // Generate dynamic QR via the active provider
    const qrResult = await provider.createPaymentQr({
      orderId: order.id,
      orderNumber: order.order_number,
      amount: validatedData.verifiedTotal,
      customerName: validatedData.customer.name,
      customerPhone: validatedData.customer.phone,
      customerEmail: validatedData.customer.email,
      expiryMinutes: 12
    });

    const paymentAttemptId = `pay_att_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // Store payment attempt record
    const paymentRecord = await ServerDB.createPayment({
      id: paymentAttemptId,
      order_id: order.id,
      order_number: order.order_number,
      provider: provider.getProviderName(),
      mode: provider.getMode(),
      status: 'PENDING',
      amount: validatedData.verifiedTotal,
      currency: 'INR',
      gateway_qr_id: qrResult.gatewayQrId,
      qr_code_url: qrResult.qrImageUrl,
      upi_intent_url: qrResult.upiIntentUrl,
      customer_phone: validatedData.customer.phone,
      customer_email: validatedData.customer.email,
      expires_at: qrResult.expiresAt
    });

    // Link payment info back to the order
    await ServerDB.updateOrder(order.id, {
      payment_attempt_id: paymentAttemptId,
      payment_provider: provider.getProviderName(),
      gateway_qr_id: qrResult.gatewayQrId,
      qr_code_url: qrResult.qrImageUrl,
      upi_intent_url: qrResult.upiIntentUrl,
      payment_expires_at: qrResult.expiresAt
    });

    return res.json({
      success: true,
      order_id: order.id,
      order_number: order.order_number,
      payment_id: paymentAttemptId,
      gateway_qr_id: qrResult.gatewayQrId,
      provider: provider.getProviderName(),
      mode: provider.getMode(),
      is_simulated: provider.getMode() === 'SIMULATED',
      label: qrResult.label || (provider.getMode() === 'TEST' ? 'TEST MODE' : undefined),
      amount: validatedData.verifiedTotal,
      currency: 'INR',
      qr_image_url: qrResult.qrImageUrl,
      upi_intent_url: qrResult.upiIntentUrl,
      expires_at: qrResult.expiresAt,
      status: 'PENDING'
    });
  } catch (err) {
    console.error('[Payment Route] /create-qr error:', err);
    return res.status(400).json({
      success: false,
      error: err.message || 'Failed to initiate dynamic UPI QR payment.'
    });
  }
});

/**
 * 3. GET /api/payment/status/:orderId
 * Authoritative payment status check queried against database and gateway.
 */
paymentRouter.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await ServerDB.getOrder(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found.'
      });
    }

    // 1. If already marked PAID in DB, return immediate success (fast path)
    if (order.payment_status === 'PAID') {
      return res.json({
        success: true,
        order_id: order.id,
        order_number: order.order_number,
        is_paid: true,
        status: 'PAID',
        verified_at: order.payment_verified_at || order.updated_at
      });
    }

    const provider = getActiveProvider();
    const payment = await ServerDB.getPaymentByOrderId(orderId);
    const gatewayQrId = payment?.gateway_qr_id || order.gateway_qr_id;

    if (!gatewayQrId) {
      return res.json({
        success: true,
        order_id: order.id,
        order_number: order.order_number,
        is_paid: false,
        status: order.payment_status || 'PENDING'
      });
    }

    // 2. Query authoritative payment gateway API
    const gatewayCheck = await provider.checkPaymentStatus(
      gatewayQrId,
      payment?.gateway_payment_id || order.gateway_payment_id
    );

    if (gatewayCheck.isPaid) {
      await ServerDB.markPaymentSuccessful({
        orderId: order.id,
        paymentId: payment?.id,
        gatewayPaymentId: gatewayCheck.gatewayPaymentId,
        gatewayQrId: gatewayQrId,
        amount: gatewayCheck.paidAmount || order.total_amount,
        provider: provider.getProviderName(),
        paidAt: gatewayCheck.paidAt
      });

      return res.json({
        success: true,
        order_id: order.id,
        order_number: order.order_number,
        is_paid: true,
        status: 'PAID',
        verified_at: gatewayCheck.paidAt || new Date().toISOString()
      });
    }

    if (gatewayCheck.status === 'EXPIRED') {
      await ServerDB.updateOrder(order.id, { payment_status: 'EXPIRED' });
      if (payment) await ServerDB.updatePayment(payment.id, { status: 'EXPIRED' });
      return res.json({
        success: true,
        order_id: order.id,
        order_number: order.order_number,
        is_paid: false,
        status: 'EXPIRED',
        message: 'The QR code has expired.'
      });
    }

    if (gatewayCheck.status === 'FAILED') {
      await ServerDB.updateOrder(order.id, { payment_status: 'FAILED' });
      if (payment) await ServerDB.updatePayment(payment.id, { status: 'FAILED', failure_reason: gatewayCheck.failureReason });
      return res.json({
        success: true,
        order_id: order.id,
        order_number: order.order_number,
        is_paid: false,
        status: 'FAILED',
        error: gatewayCheck.failureReason || 'Payment failed.'
      });
    }

    return res.json({
      success: true,
      order_id: order.id,
      order_number: order.order_number,
      is_paid: false,
      status: 'PENDING'
    });
  } catch (err) {
    console.error('[Payment Route] /status/:orderId error:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to verify payment status.'
    });
  }
});

/**
 * 4. POST /api/payment/verify-signature
 * Authoritative server-side verification of Razorpay payment signature
 * NEVER marks order as PAID based solely on frontend callback!
 */
paymentRouter.post('/verify-signature', async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        verified: false,
        error: 'Missing required payment verification parameters.'
      });
    }

    const order = await ServerDB.getOrder(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        verified: false,
        error: 'Order not found in database.'
      });
    }

    // Idempotency: If already verified and PAID, immediately return success
    if (order.payment_status === 'PAID') {
      console.log(`[Payment Route] Order ${order.order_number} already verified as PAID. Returning idempotent success.`);
      return res.json({
        success: true,
        verified: true,
        order_id: order.id,
        order_number: order.order_number,
        status: 'PAID',
        verified_at: order.payment_verified_at || new Date().toISOString()
      });
    }

    const provider = getActiveProvider();

    // Verify cryptographic signature
    const verification = await provider.verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    });

    if (!verification.isValid) {
      console.warn(`[Payment Route] Cryptographic verification failed for order ${order.order_number}:`, verification.error);
      
      // Update payment record to reflect failure
      const payment = await ServerDB.getPaymentByOrderId(order.id);
      if (payment) {
        await ServerDB.updatePayment(payment.id, {
          status: 'FAILED',
          failure_reason: verification.error || 'Cryptographic signature mismatch.'
        });
      }

      return res.status(400).json({
        success: false,
        verified: false,
        error: 'Payment verification failed: Invalid cryptographic signature.'
      });
    }

    // Idempotently mark payment and order as successful
    await ServerDB.markPaymentSuccessful({
      orderId: order.id,
      gatewayPaymentId: razorpayPaymentId,
      gatewayOrderId: razorpayOrderId,
      amount: verification.amount || order.total_amount,
      provider: provider.getProviderName(),
      method: verification.method || 'upi',
      paidAt: verification.paidAt || new Date().toISOString()
    });

    console.log(`[Payment Route] Order ${order.order_number} successfully verified and confirmed via Razorpay ${verification.method || 'UPI Intent'}!`);

    return res.json({
      success: true,
      verified: true,
      order_id: order.id,
      order_number: order.order_number,
      status: 'PAID',
      method: verification.method || 'upi',
      verified_at: verification.paidAt || new Date().toISOString()
    });
  } catch (err) {
    console.error('[Payment Route] /verify-signature error:', err);
    return res.status(500).json({
      success: false,
      verified: false,
      error: err.message || 'Server error during payment signature verification.'
    });
  }
});

/**
 * 5. POST /api/payment/webhook
 * Production webhook endpoint with cryptographic signature verification.
 */
paymentRouter.post('/webhook', async (req, res) => {
  try {
    const provider = getActiveProvider();

    // Verify webhook signature
    const signature =
      req.headers['x-razorpay-signature'] ||
      req.headers['x-webhook-signature'] ||
      req.headers['x-signature'];

    const rawBody = req.rawBody || JSON.stringify(req.body);

    const isValid = provider.verifyWebhookSignature(rawBody, signature);
    if (!isValid) {
      console.warn('[Webhook] Rejected invalid webhook signature!');
      return res.status(400).json({ error: 'Invalid webhook signature' });
    }

    // Parse and normalize event
    const event = provider.parseWebhookEvent(req.body);

    if (event.status === 'PAID') {
      let orderId = event.orderId;
      
      // If orderId not in notes, search by gateway QR ID
      if (!orderId && event.gatewayQrId) {
        const payment = await ServerDB.getPayment(event.gatewayQrId);
        if (payment) orderId = payment.order_id;
      }

      if (orderId) {
        await ServerDB.markPaymentSuccessful({
          orderId,
          gatewayPaymentId: event.gatewayPaymentId,
          gatewayQrId: event.gatewayQrId,
          amount: event.amount,
          provider: provider.getProviderName(),
          paidAt: event.timestamp
        });
      }
    } else if (event.status === 'FAILED' && event.orderId) {
      await ServerDB.updateOrder(event.orderId, {
        payment_status: 'FAILED'
      });
    }

    // Always respond 200 OK to acknowledged webhooks
    return res.json({ status: 'ok', received: true });
  } catch (err) {
    console.error('[Webhook] Error processing webhook:', err);
    return res.status(500).json({ error: 'Webhook processing error' });
  }
});

/**
 * 5. POST /api/payment/simulate-completion
 * DEV ONLY: Test helper allowing developers to simulate bank payment events without real money.
 */
paymentRouter.post('/simulate-completion', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Simulation endpoint disabled in production.' });
  }

  try {
    const { orderId, outcome = 'SUCCESS', failureReason } = req.body;
    const order = await ServerDB.getOrder(orderId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found for simulation.' });
    }

    const provider = getActiveProvider();
    if (provider.getProviderName() === 'SIMULATED' && typeof provider.simulatePaymentCompletion === 'function') {
      if (order.gateway_qr_id) {
        provider.simulatePaymentCompletion(order.gateway_qr_id, outcome, failureReason);
      }
    }

    if (outcome === 'SUCCESS') {
      await ServerDB.markPaymentSuccessful({
        orderId: order.id,
        gatewayPaymentId: `sim_pay_${Date.now()}`,
        gatewayQrId: order.gateway_qr_id || `sim_qr_${Date.now()}`,
        amount: order.total_amount,
        provider: 'SIMULATED'
      });

      return res.json({
        success: true,
        message: 'Successfully simulated bank payment approval.',
        status: 'PAID'
      });
    } else {
      await ServerDB.updateOrder(order.id, {
        payment_status: 'FAILED'
      });

      return res.json({
        success: true,
        message: 'Successfully simulated payment failure.',
        status: 'FAILED'
      });
    }
  } catch (err) {
    console.error('Simulate completion error:', err);
    return res.status(500).json({ error: err.message });
  }
});
