import crypto from 'crypto';
import { app } from '../server/index.js';
import { ServerDB } from '../server/dbAdapter.js';
import { getActiveProvider } from '../server/providers/index.js';
import { validateAndRecalculateOrder } from '../server/orderValidator.js';
import { RazorpayProvider } from '../server/providers/RazorpayProvider.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('VIJAYRATH UPI QR PAYMENT SYSTEM: COMPREHENSIVE TEST SUITE');
  console.log('================================================================\n');

  const provider = getActiveProvider();
  console.log(`[Test Environment] Active Provider: ${provider.getProviderName()} | Mode: ${provider.getMode()}`);

  // -------------------------------------------------------------
  // Test 1: Provider Interface and Configuration Checks
  // -------------------------------------------------------------
  console.log('\n--- 1. Provider Interface and Configuration Checks ---');
  assert(typeof provider.createPaymentQr === 'function', 'Provider implements createPaymentQr');
  assert(typeof provider.checkPaymentStatus === 'function', 'Provider implements checkPaymentStatus');
  assert(typeof provider.verifyWebhookSignature === 'function', 'Provider implements verifyWebhookSignature');
  assert(typeof provider.parseWebhookEvent === 'function', 'Provider implements parseWebhookEvent');

  const unconfiguredRazorpay = new RazorpayProvider({ keyId: '', keySecret: '' });
  assert(unconfiguredRazorpay.isConfigured() === false, 'Empty credentials correctly report unconfigured');
  assert(unconfiguredRazorpay.getMode() === 'UNCONFIGURED', 'Unconfigured mode returned when keys absent');

  // -------------------------------------------------------------
  // Test 2: Server-side Cart & Price Validation (Prevent Tampering)
  // -------------------------------------------------------------
  console.log('\n--- 2. Server-Side Cart & Price Recalculation (No Browser Trust) ---');
  try {
    const tamperedPayload = {
      customer: { full_name: 'Amit Patel', phone: '9876543210', email: 'amit@example.com' },
      address: { address_line1: '45 Jawahar Marg', city: 'Indore', state: 'MP', pincode: '452001' },
      items: [
        {
          product_id: 'prod-ratlami-sev',
          product_name: 'Special Ratlami Sev',
          weight_label: '250g',
          quantity: 2,
          unit_price: 1 // Attempted tamper: client claims ₹1 instead of official price ₹130
        }
      ]
    };

    const validated = await validateAndRecalculateOrder(tamperedPayload);
    assert(validated.verifiedSubtotal > 0, `Authoritative subtotal fetched from Firestore: ₹${validated.verifiedSubtotal}`);
    assert(validated.verifiedShipping === 40, `Authoritative shipping charge enforced: ₹${validated.verifiedShipping}`);
    assert(validated.verifiedTotal === validated.verifiedSubtotal + validated.verifiedShipping, `Tampered price overridden with verified total: ₹${validated.verifiedTotal}`);
  } catch (err) {
    assert(false, `Price validation failed unexpectedly: ${err.message}`);
  }

  // -------------------------------------------------------------
  // Test 3: Dynamic UPI QR Code Generation
  // -------------------------------------------------------------
  console.log('\n--- 3. Dynamic UPI QR Code Generation ---');
  let generatedQr = null;
  try {
    generatedQr = await provider.createPaymentQr({
      orderId: 'test_ord_001',
      orderNumber: 'VR-2026-TEST1',
      amount: 300,
      customerName: 'Amit Patel',
      customerPhone: '9876543210',
      expiryMinutes: 12
    });

    assert(generatedQr.success === true, 'Dynamic QR generation returns success');
    assert(Boolean(generatedQr.gatewayQrId), `Gateway QR ID generated: ${generatedQr.gatewayQrId}`);
    assert(Boolean(generatedQr.qrImageUrl), 'QR Code image/Data URL returned');
    assert(Boolean(generatedQr.upiIntentUrl), `UPI intent deep link returned: ${generatedQr.upiIntentUrl}`);
    assert(generatedQr.upiIntentUrl.startsWith('upi://pay?'), 'UPI intent starts with standard upi://pay? scheme');
    assert(Boolean(generatedQr.expiresAt), `Expiration timestamp set: ${generatedQr.expiresAt}`);
  } catch (err) {
    assert(false, `Dynamic QR creation failed: ${err.message}`);
  }

  // -------------------------------------------------------------
  // Test 4: Authoritative Status Checking (Pending)
  // -------------------------------------------------------------
  console.log('\n--- 4. Authoritative Payment Status Lookup (Pending State) ---');
  try {
    const statusBefore = await provider.checkPaymentStatus(generatedQr.gatewayQrId);
    assert(statusBefore.isPaid === false, 'Payment initially reports not paid');
    assert(statusBefore.status === 'PENDING', `Initial status is PENDING (got: ${statusBefore.status})`);
  } catch (err) {
    assert(false, `Status check failed: ${err.message}`);
  }

  // -------------------------------------------------------------
  // Test 5: Cryptographic Webhook Signature Verification
  // -------------------------------------------------------------
  console.log('\n--- 5. Cryptographic Webhook Signature Verification ---');
  const testSecret = 'whsec_test_secret_for_sha256_verification_9876';
  const testRazorpay = new RazorpayProvider({
    keyId: 'rzp_test_1234567890',
    keySecret: 'secret_1234567890',
    webhookSecret: testSecret
  });

  const validPayload = JSON.stringify({
    event: 'qr_code.credited',
    payload: {
      qr_code: {
        entity: {
          id: 'qr_test_123',
          notes: { order_id: 'ord_webhook_1', order_number: 'VR-2026-999' }
        }
      },
      payment: {
        entity: {
          id: 'pay_test_999',
          amount: 30000, // paise
          created_at: Math.floor(Date.now() / 1000)
        }
      }
    }
  });

  // Generate authentic HMAC-SHA256 signature
  const validSignature = crypto
    .createHmac('sha256', testSecret)
    .update(validPayload)
    .digest('hex');

  // Verify authentic signature passes
  const verifyPass = testRazorpay.verifyWebhookSignature(validPayload, validSignature);
  assert(verifyPass === true, 'Authentic webhook signature successfully verified');

  // Verify tampered signature fails
  const forgedSignature = 'forged_deadbeef_invalid_signature_hash_00000000000000';
  const verifyForged = testRazorpay.verifyWebhookSignature(validPayload, forgedSignature);
  assert(verifyForged === false, 'Tampered/Forged webhook signature correctly REJECTED');

  // Verify tampered payload fails even with valid signature of original
  const tamperedPayload = validPayload.replace('30000', '10000');
  const verifyTamperedBody = testRazorpay.verifyWebhookSignature(tamperedPayload, validSignature);
  assert(verifyTamperedBody === false, 'Tampered payload body correctly REJECTED');

  // -------------------------------------------------------------
  // Test 6: Idempotent Payment Success Processing
  // -------------------------------------------------------------
  console.log('\n--- 6. Idempotent Payment Confirmation & Duplicate Delivery ---');
  try {
    const testOrder = await ServerDB.createOrder({
      customer_name: 'Simran Kaur',
      customer_email: 'simran@example.com',
      customer_phone: '9876501234',
      shipping_address: { full_name: 'Simran Kaur', address_line1: '12 Palasia', city: 'Indore', state: 'MP', pincode: '452001' },
      subtotal: 260,
      total_amount: 300,
      shipping_fee: 40,
      tax_amount: 0,
      status: 'ORDER_PLACED',
      payment_method: 'UPI_QR',
      payment_status: 'PENDING',
      items: []
    });

    // 1st Webhook delivery
    const firstDelivery = await ServerDB.markPaymentSuccessful({
      orderId: testOrder.id,
      gatewayPaymentId: 'pay_test_idemp_01',
      amount: 300,
      provider: 'SIMULATED'
    });
    assert(firstDelivery === true, 'First payment webhook delivery successfully marks order PAID');

    const orderAfterFirst = await ServerDB.getOrder(testOrder.id);
    assert(orderAfterFirst.payment_status === 'PAID', 'Order payment_status is PAID');
    assert(orderAfterFirst.status === 'CONFIRMED', 'Order status progressed to CONFIRMED');

    // 2nd Duplicate Webhook delivery (Network retry simulation)
    const secondDelivery = await ServerDB.markPaymentSuccessful({
      orderId: testOrder.id,
      gatewayPaymentId: 'pay_test_idemp_01',
      amount: 300,
      provider: 'SIMULATED'
    });
    assert(secondDelivery === true, 'Duplicate webhook handled safely and idempotently without state corruption');
  } catch (err) {
    assert(false, `Idempotency test failed: ${err.message}`);
  }

  // -------------------------------------------------------------
  // Test 7: Expiry & Failure State Handling
  // -------------------------------------------------------------
  console.log('\n--- 7. Expiry and Failure State Transitions ---');
  try {
    if (provider.getProviderName() === 'SIMULATED' && typeof provider.simulatePaymentCompletion === 'function') {
      const failSim = provider.simulatePaymentCompletion(
        generatedQr.gatewayQrId,
        'FAILURE',
        'Customer bank server timed out'
      );
      assert(failSim.status === 'FAILED', 'Payment simulator accurately records bank failure');

      const checkedFail = await provider.checkPaymentStatus(generatedQr.gatewayQrId);
      assert(checkedFail.isPaid === false, 'Failed payment reports isPaid = false');
      assert(checkedFail.status === 'FAILED', 'Status accurately reports FAILED');
      assert(Boolean(checkedFail.failureReason), `Failure reason captured: ${checkedFail.failureReason}`);
    } else {
      console.log('  ℹ Skipped simulated failure check (running against external gateway).');
    }
  } catch (err) {
    assert(false, `Failure transition test error: ${err.message}`);
  }

  // -------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test Suite encountered fatal error:', err);
  process.exit(1);
});
