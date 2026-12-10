# VijayRath Premium Delite — UPI QR Code Payment Integration Guide

This guide details the architecture, setup instructions, security practices, and operational procedures for the dynamic UPI QR code payment system implemented for the VijayRath e-commerce platform.

---

## 1. System Overview

The VijayRath UPI QR payment integration follows a **server-authoritative, zero-trust payment lifecycle**:

1. **Server-Side Recalculation**: The browser cart is never trusted. The server (`server/orderValidator.js`) re-fetches live product variants, stock, coupon discounts, and pincode delivery charges directly from the authoritative database before generating any payment amount.
2. **Dynamic UPI QR Generation**: The server calls the payment gateway provider to create a dynamic single-use UPI QR code for the exact order total in INR with a 12-minute expiration window.
3. **Dual Verification Channels**:
   - **Real-Time Polling**: The customer checkout screen polls `/api/payment/status/:orderId` at safe intervals (4s initial, backed off to 8s) which authoritatively verifies status with the gateway.
   - **Cryptographic Webhooks**: The gateway pushes raw notifications to `/api/payment/webhook`. The server cryptographically verifies the `X-Razorpay-Signature` using HMAC-SHA256 and `crypto.timingSafeEqual`.
4. **Idempotent Order Confirmation**: A payment confirmation updates the order status to `CONFIRMED`, marks `payment_status: 'PAID'`, logs an audit trail, emits admin and customer notifications, and ensures duplicate webhooks or repeated status queries never duplicate loyalty rewards or status logs.

---

## 2. Supported Payment Providers

The codebase implements a **modular provider architecture** (`server/providers/`):

- **Razorpay Provider (`RazorpayProvider.js`)**: Production-ready implementation using official Razorpay Dynamic UPI QR code APIs (`/v1/payments/qr_codes`) and webhook signature verification.
- **Simulated Provider (`SimulatedProvider.js`)**: Development-only test adapter that runs when gateway credentials have not yet been configured. Automatically blocked in production (`NODE_ENV=production`).

---

## 3. Merchant Account Setup & Activation (Razorpay)

To activate real UPI payments, complete the following steps:

### Step 1: Register Your Business Account
1. Visit [https://razorpay.com](https://razorpay.com) and create an account.
2. Complete your business KYC with business registration, bank account details, and GSTIN/PAN.

### Step 2: Enable UPI Dynamic QR Feature
1. In the Razorpay Dashboard, navigate to **Settings > Payment Methods**.
2. Verify that **UPI** is activated.
3. Ensure **QR Codes / Dynamic UPI QR** is enabled on your merchant account.

### Step 3: Generate API Credentials
1. In the Razorpay Dashboard, switch to **Test Mode** (or **Live Mode** once KYC is verified).
2. Go to **Settings > API Keys > Generate Key**.
3. Note your:
   - **Key ID**: Starts with `rzp_test_...` (Sandbox) or `rzp_live_...` (Live).
   - **Key Secret**: 32-character secret key. Store this securely.

### Step 4: Configure Webhooks
1. In Razorpay Dashboard, go to **Settings > Webhooks > Add New Webhook**.
2. Set **Webhook URL**: `https://<your-live-domain.com>/api/payment/webhook`
   *(For local testing with live Razorpay webhooks, use a tunnel like ngrok: `https://<id>.ngrok-free.app/api/payment/webhook`)*
3. Set a strong random **Secret** (e.g. 32-character string).
4. Under **Active Events**, select:
   - `qr_code.credited`
   - `payment.captured`
   - `payment.failed`
5. Save the webhook.

---

## 4. Environment Configuration (`.env`)

Add the following environment variables to your `.env` file (never commit `.env` to Git):

```env
# =========================================================================
# VIJAYRATH PAYMENT GATEWAY CONFIGURATION (SERVER-SIDE ONLY)
# =========================================================================

# Active Payment Provider (RAZORPAY or SIMULATED)
PAYMENT_GATEWAY_PROVIDER=RAZORPAY

# Razorpay Credentials (rzp_test_... for sandbox, rzp_live_... for production)
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_secret_here

# Razorpay Webhook Secret (Matches secret set in Razorpay Dashboard > Settings > Webhooks)
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_he
# Development Simulator (Set to false when live gateway credentials are in place)
ENABLE_DEV_PAYMENT_SIMULATOR=false

# Server Port
PORT=5001
```

> **Security Note:** Secrets are accessible **only** on the backend server. No `VITE_` prefix is used for gateway secrets, guaranteeing they are never bundled into client-side JavaScript.

---

## 5. Development Mode Without Gateway Credentials

When merchant credentials are not yet configured:

1. The platform automatically activates the **Simulated Provider**.
2. The customer checkout modal visibly displays an amber notice:
   **`⚠️ TEST MODE — NO REAL MONEY MOVES (Merchant Account Pending)`**
3. A dynamic, scannable QR code is generated using the local `qrcode` engine.
4. Interactive testing buttons (`[Simulate Bank Approval]` and `[Simulate Bank Decline]`) allow complete testing of the checkout flow, timer, polling, status transitions, and order receipt without deducting real funds.
5. All records created in this mode are tagged with `mode: 'SIMULATED'`.

---

## 6. How to Run & Test

### Running Locally
```bash
# Start frontend and payment API together:
npm run dev

# Or run standalone API server on port 5001:
npm run server
```

### Running the Automated Test Suite
The automated test suite runs 28 end-to-end integration assertions verifying dynamic QR generation, price tampering protection, webhook HMAC validation, duplicate webhook safety, and failure transitions:

```bash
node scripts/testPaymentIntegration.js
```

---

## 7. Security Protections Summary

| Protection | Implementation Mechanism |
| :--- | :--- |
| **Price Tampering Prevention** | Cart totals and line items are re-fetched from database products; client prices are discarded. |
| **Webhook Forgery Protection** | Signatures are checked using HMAC-SHA256 with timing-safe comparison (`crypto.timingSafeEqual`). |
| **Duplicate Delivery (Idempotency)** | Orders already marked `PAID` ignore duplicate webhook events safely without re-awarding points. |
| **Secret Leakage Prevention** | All API keys and secrets reside strictly in Node server environment variables. |
| **Polling Flooding Mitigation** | Safe 4-second polling throttles down after 3 minutes to prevent server flooding. |
| **PIN / Auth Data Zero-Storage** | No customer UPI PINs, bank passwords, or OTPs are ever accepted, requested, or stored. |
