# VIJAYRATH – COMPLETE WEBSITE TECHNICAL AUDIT & QUALITY ASSURANCE

**Audit Date:** 2026-12-09  
**Workspace Audited:** `f:\WEBSITE SHOP`  
**Audit Scope:** Full-stack read-only inspection, static analysis, live HTTP/DB verification, and quality assurance review (zero source files, schemas, or environment variables were modified).

> [!IMPORTANT]
> **Verification Scope & Testing Honesty Notice**
> - **Static Code & Architecture Audit:** Completed across all frontend pages/components, contexts, services, Express backend, payment providers, Firestore rules, Capacitor Android project, SQL legacy files, and operational scripts.
> - **Automated CLI & Live API/Firestore Verification:** Executed `tsc --noEmit`, `oxlint`, `node --check`, `scripts/verifyFirestore.cjs` (read-only), asset size checks, and live HTTP probes (`GET /`, `GET /api/health`, `GET /api/payment/config`, `GET /api/payment/status/:orderId`).
> - **Live Browser Interactive UI Audit:** **Blocked / Not Executed** — the Chrome DevTools browser automation agent failed to connect (`DevToolsActivePort` not found at `C:\Users\saira\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`). All UI/workflow observations in Sections 3, 6, 7, 9, and 10 are verified from source code inspection rather than live browser clicks.
> - **Payment Integration Script (`scripts/testPaymentIntegration.js`):** **Not Executed** — inspecting the script revealed it calls `ServerDB.createOrder` and `ServerDB.markPaymentSuccessful`, which write test records into live Firestore (`vijayrath-8b406`) when `firebase-service-account.json` is present.

---

## 1. Project Overview

**VijayRath Premium Delight** is a full-stack e-commerce web application (and Capacitor-wrapped Android hybrid app) for an Indian Namkeen & Bakery brand (established 1996, Khoraj, Gandhinagar, Gujarat).

### Current Architecture Overview
- **Customer-Facing Storefront & User Panel (`src/pages/*`, `src/pages/user/*`):** React 19 + React Router v7 SPA featuring instant browsing (`Home`, `Products`, `ProductDetails`, `Categories`), local-storage cart with coupon support (`Cart`), a two-step authenticated checkout supporting Razorpay Checkout SDK (`ONLINE`), dynamic UPI QR (`UPI_QR`, currently unreachable in UI), and Cash on Delivery (`COD`), plus a Customer Account area (`UserProfile`, `MyOrders`, `OrderDetails`, `AddressManagement`, `AccountSettings`).
- **SaaS Admin Panel (`src/components/admin/AdminLayout.tsx`, `src/pages/admin/*`):** 17 admin routes covering KPIs (`AdminDashboard`), order lifecycle & WhatsApp/invoice tools (`AdminOrders`), products (`AdminProducts`), categories (`AdminCategories`), per-variant stock adjustments (`AdminInventory`), customers (`AdminCustomers`), reviews (`AdminReviews`), coupons (`AdminCoupons`), delivery rules (`AdminDelivery`), support (`AdminSupport`), FAQs (`AdminFAQs`), notifications (`AdminNotifications`), analytics (`AdminAnalytics`), CSV exports (`AdminReports`), audit logs (`AdminAuditLogs`), store settings (`AdminSettings`), and admin profile (`AdminProfile`).
- **Backend Payment Server (`server/index.js`, `server/routes/paymentRoutes.js`):** Express 5 REST API mounted both standalone (`PORT=5001`) and inside Vite dev middleware (`/api` in `vite.config.ts`). Handles payment configuration, server-side order recalculation (`server/orderValidator.js`), Razorpay Standard Order creation, Dynamic UPI QR generation, HMAC-SHA256 signature verification, webhook ingestion, and dev simulation (`SimulatedProvider` / `RazorpayProvider`).
- **Database & Auth Architecture:** Migrated from Supabase (`supabase/*.sql`, `src/lib/supabase.ts` deprecated) to **Firebase** (Firebase Auth for Phone OTP + Email/Password, Cloud Firestore via Client SDK `src/services/firebaseDb.ts` with `localStorage` fallback in `src/services/db.ts`, and `firebase-admin` in `server/dbAdapter.js` using `firebase-service-account.json`).
- **Mobile Packaging (`android/`, `capacitor.config.json`):** Capacitor v8.5 Android project (`com.vijayrath.app`) wrapping `dist/`.

---

## 2. Existing Technology Stack

| Layer | Technology / Tool | Version / Details | Source |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React + TypeScript | `react` `^19.2.8`, `react-dom` `^19.2.8`, `typescript` `~6.0.2` | `package.json` |
| **Routing** | React Router DOM | `react-router-dom` `^7.18.2` (`BrowserRouter`) | `package.json`, `src/App.tsx` |
| **Build Tool & Styling** | Vite + Tailwind CSS | `vite` `^8.2.2`, `tailwindcss` `^4.3.3`, `@tailwindcss/vite` `^4.3.3` | `package.json`, `vite.config.ts` |
| **Icons** | Lucide React | `lucide-react` `^1.34.0` | `package.json` |
| **Backend Server** | Node.js + Express | `express` `^5.3.0`, `cors` `^2.8.6`, `dotenv` `^18.0.8` | `package.json`, `server/index.js` |
| **Database & Auth** | Firebase (Client + Admin) | `firebase` `^13.0.0`, `firebase-admin` `^13.10.0` | `package.json`, `src/lib/firebase.ts`, `server/dbAdapter.js` |
| **Payment Gateway** | Razorpay REST + Checkout SDK + QR | `RazorpayProvider` (Fetch API v1) + `qrcode` `^1.5.4` + `checkout.razorpay.com/v1/checkout.js` | `server/providers/RazorpayProvider.js`, `src/utils/razorpayLoader.ts` |
| **Mobile Wrapper** | Capacitor Android | `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` `^8.5.0` | `package.json`, `capacitor.config.json` |
| **Linting** | Oxlint | `oxlint` `^1.79.0` (`react/rules-of-hooks`, `react/only-export-components`) | `package.json`, `.oxlintrc.json` |
| **Legacy / Unused** | Supabase JS Client | `@supabase/supabase-js` `^2.112.4` (stubbed out in `src/lib/supabase.ts`) | `package.json`, `supabase/*.sql` |
| **Environment Config** | `.env`, `.env.example` | Firebase client vars (`VITE_FIREBASE_*`) set; Razorpay keys empty; `ENABLE_DEV_PAYMENT_SIMULATOR=true`; `PORT=5001` | `.env`, `.env.example` |
| **Image / File Storage** | Static `public/` assets + URL strings | Local JPEGs/PNGs/SVGs in `public/`; Firebase Storage bucket configured in `.env`, not wired for uploads | `public/`, `src/pages/admin/AdminProducts.tsx` |

---

## 3. Frontend Audit

### Customer-Facing Pages & Components Inventory
- **Public Pages:** `Home.tsx`, `Products.tsx`, `ProductDetails.tsx`, `Categories.tsx`, `Cart.tsx`, `OrderConfirmation.tsx`, `AboutUs.tsx`, `FAQ.tsx`, `CustomerCare.tsx`, `PrivacyPolicy.tsx`, `TermsConditions.tsx`.
- **Auth Pages:** `Login.tsx` (Phone +91 OTP), `Register.tsx` (redirects to `/login`), `ForgotPassword.tsx`, `AdminLogin.tsx`.
- **Protected Customer Pages (`CustomerRoute`):** `Checkout.tsx`, `UserProfile.tsx`, `MyOrders.tsx`, `OrderDetails.tsx`, `AddressManagement.tsx`, `AccountSettings.tsx`.
- **Shared Components & Contexts:** `Header.tsx`, `Footer.tsx`, `ProductCard.tsx`, `ProfileDropdown.tsx`, `LocationSelector.tsx`, `SplashScreen.tsx`, `VijayrathLogo.tsx` (unused), `VegMark.tsx`, `WhatsAppFloatingButton.tsx`, `CorporateBulkModal.tsx`, `InvoiceModal.tsx`, `UpiIntentSelector.tsx`, `UpiQrPaymentModal.tsx`, `AuthContext.tsx`, `CartContext.tsx`, `LocationContext.tsx` (unmounted/unused).

### Observed Frontend Findings
- **Navigation & Layout:**
  - `Header.tsx:278` hides `<nav className="hidden lg:flex">` below `1024px` without any mobile menu drawer, and hides the search bar (`hidden md:flex`) below `768px` without a mobile search trigger.
  - `App.tsx:162` redirects all unknown routes (`*`) silently to `/` instead of rendering a 404 page.
  - `SplashScreen.tsx` blocks app mount for 2 seconds (`App.tsx:172-185`) per browser session tab.
- **Broken Flows & Bugs:**
  - **A4 Invoice Print Blank (`src/index.css:122-129`, `InvoiceModal.tsx:136, 324`):** Print CSS hides `body *` except `#thermal-pos-receipt`, which only exists on the thermal slip, leaving A4 Tax Invoices blank when printed.
  - **Broken Review Link (`OrderDetails.tsx:198`):** Links to `/products/${item.product_id}`, but `ProductDetails.tsx:49` queries by `slug`, causing `"Product Not Found"`.
  - **Null Variant Crash (`Home.tsx:68`, `Header.tsx:77`, `CartContext.tsx:97-117`):** Quick-Add passes `product.variants?.[0] || null` into `addToCart`, which directly dereferences `variant.id` and `variant.stock`.
  - **Corporate Bulk Modal Bug (`CorporateBulkModal.tsx:32-46`):** Sends `user_name`/`user_email`/`user_phone` instead of `SupportTicket`'s `name`/`email`/`phone`, triggers a TypeScript error (`TS2353`), and calls `setSubmitted(true)` even inside the `catch` block.
  - **Shipping Threshold Contradictions:** `Cart.tsx:35` promotes free shipping at `₹250`, whereas `CartContext.tsx:196` and `Checkout.tsx:252` charge `₹40`/pincode rate below `₹500`.
  - **Unreachable `UPI_QR` Payment Path:** `Checkout.tsx:405-441` implements `UPI_QR` + `UpiQrPaymentModal`, but `UpiIntentSelector.tsx` only provides `ONLINE` and `COD` options.
  - **Checkout Validation & Retry Issues (`Checkout.tsx:122-325`):** Step 1 skips validating `email`, while Step 2 (`handlePlaceOrder`) blocks with `alert()` if `email` is empty. Retrying `ONLINE` payment creates duplicate pending orders because `existingOrderId` is only wired to `activePaymentData?.order_id` (used only by `UPI_QR`). `Checkout.tsx:990` hardcodes `"Razorpay Test Mode"` badge regardless of actual gateway mode.
  - **Variant Stock & Availability Ignored:** `ProductCard.tsx:77-79` checks `product.stock_quantity` instead of `selectedVariant.stock`; `ProductDetails.tsx:356` allows incrementing quantity past `selectedVariant.stock`; `Home.tsx` and `Products.tsx` do not filter out `is_available === false` items; `Products.tsx:85-86` sorts by MRP (`price`) rather than `discount_price || price`.
  - **Global CSS Disables Spinners (`src/index.css:25-30`):** `animation: none !important; transition: none !important;` kills all Tailwind `animate-spin` loading indicators and progress bar transitions.
  - **WhatsApp Share Target (`OrderConfirmation.tsx:38-52`):** Opens `wa.me/${customerPhone}` instead of store WhatsApp or generic share URL.
  - **Address Form Gap (`AddressManagement.tsx:19, 100-193`):** State includes `address_line2` and cards render it, but no input field exists in the form.
  - **Loading & Empty States:** `Categories.tsx` renders blank sections while `loading === true`; `MyOrders.tsx`, `OrderDetails.tsx`, `AddressManagement.tsx`, and `Checkout.tsx` lack `try/catch/finally` around async loads; `AddressManagement.tsx` and `FAQ.tsx` (filtered) lack empty states.

---

## 4. Backend Audit

### Express & Vite API Architecture
- **Entry (`server/index.js`):** Express 5.3.0 app with `cors({ origin: '*' })`, `express.json({ limit: '2mb', verify: rawBody })`, `express.urlencoded`, `GET /api/health`, `/api/payment` router, and global 500 error handler returning `err.message`. Mounted in `vite.config.ts` for `/api*` in development and runnable standalone on port `5001`.

### API Endpoints Inventory (`server/routes/paymentRoutes.js`)
1. `GET /api/health` — Returns `{ status: 'healthy', service, timestamp }`.
2. `GET /api/payment/config` — Returns active provider (`RAZORPAY` or `SIMULATED`), `is_configured`, `mode`, `is_simulated`, `currency`.
3. `POST /api/payment/create-order` — Calls `validateAndRecalculateOrder`, creates or reuses Firestore/in-memory order, calls `provider.createStandardOrder`, creates `payments` attempt record, returns Razorpay order payload.
4. `POST /api/payment/create-qr` — Same validation + creates dynamic UPI QR (`expiryMinutes: 12`) via `provider.createPaymentQr`.
5. `GET /api/payment/status/:orderId` — Checks `order.payment_status === 'PAID'` or polls `provider.checkPaymentStatus(gatewayQrId, gatewayPaymentId)`.
6. `POST /api/payment/verify-signature` — Calls `provider.verifyPaymentSignature` and `ServerDB.markPaymentSuccessful`.
7. `POST /api/payment/webhook` — Verifies HMAC-SHA256 webhook signature (`x-razorpay-signature` / `x-webhook-signature` / `x-signature`), resolves order/payment, and handles `PAYMENT_CAPTURED` / `QR_CREDITED` / `PAYMENT_FAILED`.
8. `POST /api/payment/simulate-completion` — Marks order `PAID` or `FAILED` when `NODE_ENV !== 'production'`.

### Observed Backend Findings
- **Server-Side Validation Bypasses (`server/orderValidator.js`):**
  - Unknown `product_id` falls back to trusting client-supplied `item.unit_price` (`lines 86-103`) instead of rejecting.
  - `redeemedPoints` (`lines 169-175`) subtracts any client-passed integer down to `₹1` without checking `profiles/{uid}.loyalty_points` or authenticating the caller.
  - Zero `stock_quantity` / `variant.stock` checks or `is_available` / `is_deleted` checks.
  - Shipping uses `Number(pinData.delivery_charge) || 40` (turns `₹0` delivery fee into `₹40`), checks non-existent `pinData.is_serviceable` instead of `is_active`, and hardcodes `< 500` instead of `min_order_free_delivery`.
  - Coupon check ignores `expiry_date`, `is_deleted`, and `usage_limit`, and lacks `Math.round()` / `FIXED` discount capping.
- **Payment Verification & Status Bugs (`server/routes/paymentRoutes.js`, `RazorpayProvider.js`):**
  - `/verify-signature` does not verify `razorpayOrderId === order.gateway_order_id`, does not verify `verification.amount >= order.total_amount`, and marks orders `PAID` even if `verification.isCaptured === false` (e.g., authorized-only or lookup failure at `RazorpayProvider.js:215-217`).
  - `/status/:orderId` (`lines 329-338`) skips checking Razorpay if `gatewayQrId` is absent (affecting all `/create-order` Razorpay Standard orders).
  - `/webhook` (`line 517`) calls `ServerDB.getPayment(event.gatewayQrId)` using a QR ID to query a collection keyed by `paymentAttemptId` (`pay_att_...`), always returning `null`. Also `payment.failed` webhook can overwrite an already `PAID` order.
  - `existingOrderId` reuse (`lines 55-61, 178-184`) reuses the prior order document without updating its `items`, `subtotal`, `total_amount`, or `address`.
- **Database Adapter Consistency (`server/dbAdapter.js`):**
  - `markPaymentSuccessful` (`lines 294-391`) executes non-transactional sequential updates (TOCTOU race across concurrent `/webhook`, `/status`, `/verify-signature`).
  - Writes notification fields `recipient_user_id` and `read: false` (`lines 368-381`) instead of `user_id` and `is_read` expected by `firebaseDb.ts` and `firestore.rules`.
  - `createPayment` (`paymentRoutes.js:104, 224`) omits `user_id` on `payments` docs, breaking customer read rules (`firestore.rules:72`).
  - `updatePayment` (`line 276`) does not call `sanitizeFirestoreData` and does not update `localStore.payments` on Firestore success.

---

## 5. Database Audit

### Active Firestore Collections (`vijayrath-8b406`)
Live inspection via `node scripts/verifyFirestore.cjs` confirmed the following seeded catalog/config documents:
- `categories`: **6** documents
- `products`: **4** documents
- `business_settings`: **1** document (`store_config`)
- `coupons`: **2** documents
- `delivery_pincodes`: **4** documents
- `faqs`: **3** documents
- Operational collections defined in `src/services/firebaseDb.ts` and `server/dbAdapter.js`: `profiles`, `addresses`, `orders`, `payments`, `reviews`, `customer_support`, `notifications`, `audit_logs`, `inventory_logs`.

### Schema, Relationship & Consistency Findings
1. **No Foreign-Key / Transactional Integrity & Stock Drift:** `orders` embeds `items[]`, `shipping_address`, and `status_history[]`. Neither client COD (`firebaseDb.ts:526`) nor server online payment (`dbAdapter.js:118, 294`) atomically decrements `products.stock_quantity` / `variants[].stock` or increments `coupons.used_count`.
2. **Broken `status_history` & Missing Fields Across Client/Server:**
   - `firebaseDb.ts:526` (`createOrder`) does not initialize `status_history`.
   - `firebaseDb.ts:599` (`updateOrderStatus`) ignores `changedBy` and `notes` and never appends to `status_history`.
   - `firebaseDb.ts:327` (`inventory_logs`) omits `variant_label` (`AdminInventory.tsx:258` always displays `'Standard'`) and calculates `change_quantity` against total product stock rather than variant stock.
   - `firebaseDb.ts:727` (`saveAddress`) does not clear `is_default` on sibling addresses; `AddressManagement.tsx` never writes `address_type`.
3. **Silent Split-Brain `localStorage` Fallback (`src/services/db.ts`):**
   - `db.ts` routes to `FirebaseDatabaseService`, but when Firestore returns `[]` (including on `permission-denied` errors caught in `firebaseDb.ts`), methods like `getOrders`, `getProducts`, `getPincodes`, `getCoupons`, and `getOrderById` silently fall back to or merge with `localStorage` / `mockData.ts`.
   - `db.ts:661-663` (`getOrderById`) checks `localStorage` *before* Firestore, serving stale order status if cached locally.
4. **Triple Divergent Fallback Catalogs:** Product IDs, variant IDs, prices, and default cities diverge across `src/services/mockData.ts` (`var-ratlami-250g`, 9 products, Gandhinagar), `scripts/setupFirebase.cjs` (`v-rat-250g`, 4 products), and `server/orderValidator.js` (`v-ratlami-250g`, 4 products, Indore).
5. **Full-Collection Client Scans & Missing Indexes:** `firebaseDb.ts` runs unfiltered `getDocs(collection(firestore, ...))` on `orders`, `notifications`, `products`, `audit_logs`, `inventory_logs`, `reviews`, `customer_support`, and `profiles`. No `firestore.indexes.json` exists.
6. **Orphaned Legacy SQL/Supabase Artifacts:** `supabase/schema.sql`, `supabase/phone_auth_migration.sql`, `supabase/payment_records_migration.sql`, `src/lib/supabase.ts`, and `@supabase/supabase-js` (`package.json`) remain unused alongside Firestore.

---

## 6. E-Commerce Workflow Testing

> **Execution Mode:** Static end-to-end code trace + live HTTP API probes (`/` `200`, `/api/health` `healthy`, `/api/payment/config` `SIMULATED`, `/api/payment/status/nonexistent_test_id` `404`) + live Firestore document verification (`verifyFirestore.cjs`). Interactive browser execution was blocked by missing Chrome remote debugging (`DevToolsActivePort` ENOENT).

| Journey Step | Code Path & Observed Behavior | Status / Findings |
| :--- | :--- | :--- |
| 1. Open Website | `App.tsx` renders `SplashScreen` (2s) then `Home.tsx`; `GET /` returns HTTP `200`. | **Verified (HTTP 200) / UI Code-Inspected** — 2s splash delay on every new tab. |
| 2. Browse Categories | `Categories.tsx` & `Products.tsx` query `DB.getCategories()` / `DB.getProducts()`. | **Code-Inspected** — `Categories.tsx` has no loading/empty UI; `Products.tsx` doesn't filter `is_available: false`. |
| 3. View Product Details | `ProductDetails.tsx` loads by `slug`, checks pincode, displays variants & reviews. | **Code-Inspected** — Order `Write Review` link uses `product_id` instead of `slug` (404); rating shows `4.9` with 5 stars when 0 reviews. |
| 4. Add Products to Cart | `ProductCard`, `ProductDetails`, `Home`, `Header` call `CartContext.addToCart`. | **Code-Inspected** — `Home`/`Header` quick-add crashes if product has no variants; `ProductCard` checks product stock instead of variant stock. |
| 5. Update Quantities | `Cart.tsx` & `CartContext.updateQuantity` check `variant.stock` and clamp to `<= 0` removal. | **Code-Inspected** — Works in `Cart.tsx`; `ProductDetails.tsx` `+` button does not cap at `variant.stock`. |
| 6. Remove Products | `Cart.tsx` remove button calls `removeFromCart(productId, variantId)`. | **Code-Inspected** — Clean; silently drops `appliedCoupon` without notice if subtotal falls below `min_order_value`. |
| 7. Proceed to Checkout | `/checkout` wrapped in `CustomerRoute`; redirects unauthenticated users to `/login?returnUrl=%2Fcheckout`. | **Code-Inspected** — Requires Firebase Phone Auth (OTP fallback removed; India SMS region policy was configured by user in Firebase Console). |
| 8. Delivery Info | `Checkout.tsx` Step 1 validates address & `DB.checkDeliveryPincode`. | **Code-Inspected** — `email` omitted from Step 1 validation (alerts in Step 2); `db.ts` auto-approves unknown 6-digit Indian pincodes. |
| 9. Complete Payment Flow | `ONLINE` -> `/api/payment/create-order` + Razorpay SDK -> `/verify-signature`; `COD` -> `DB.createOrder`. | **Partially Tested (`GET /api/payment/config` = `SIMULATED`)** — `UPI_QR` unreachable in UI; `ONLINE` retry creates duplicate orders; `COD` bypasses server validation. |
| 10. Order Creation | `ServerDB.createOrder` (online) or `FirebaseDatabaseService.createOrder` (COD). | **Code-Inspected** — `firebaseDb.ts` omits `status_history`; `dbAdapter.js` uses wrong notification keys (`read`, `recipient_user_id`). |
| 11. Admin Dashboard View | `AdminOrders.tsx` loads `DB.getOrders()` and opens `InvoiceModal`. | **Code-Inspected** — Global search only works on first visit to Orders; `A4` invoice prints blank page. |
| 12. Order Status Updates | `AdminOrders.tsx` calls `DB.updateOrderStatus()`. | **Code-Inspected** — `firebaseDb.ts` drops `notes`/`changedBy` and does not append `status_history`. |
| 13. Inventory Consistency | Expected stock decrement on order & restore on `CANCELLED`. | **Defect Found (Code-Inspected)** — Neither client nor server ever deducts or restores stock on orders/cancellations. |

---

## 7. Admin Dashboard Audit

- **Admin Auth & Guard (`AdminLayout.tsx:35-45`, `AdminLogin.tsx`, `AuthContext.tsx:260-274`):** Hardened to require real Firebase Email/Password authentication AND `profiles/{uid}.role === 'ADMIN'` in Firestore (demo bypasses removed).
- **Module Findings Summary (all 17 admin pages inspected):**
  - **Working Firestore-Backed Modules:** `AdminDashboard`, `AdminOrders`, `AdminProducts`, `AdminCategories`, `AdminInventory`, `AdminReviews`, `AdminSettings`, `AdminAuditLogs`, `AdminProfile`.
  - **Incomplete CRUD Modules:**
    - `AdminCoupons.tsx`: Create-only (`_editingCoupon` unused); no Edit, Disable/Enable, Delete, `max_discount_amount`, or `expiry_date` inputs.
    - `AdminFAQs.tsx`: Create/Edit only; no Delete button, `is_active`, or `display_order`.
    - `AdminDelivery.tsx`: Create pincode only (no Edit/Delete/Toggle); distance pricing settings saved to Firestore are **completely unused** at checkout; `|| 4.0` prevents saving `0` radius.
    - `AdminProducts.tsx`: Missing form inputs for `slug` (breaks storefront links for newly created Firebase products!), base `price`, `discount_price`, `stock_quantity`, `is_available`, `is_featured`, `is_popular`, `is_new`, `ingredients`, `shelf_life`, `storage_info`, `secondary_images`, and image file upload.
    - `AdminSupport.tsx`: Status dropdown only; no UI to send `admin_response`.
  - **Data Accuracy & Functional Gaps:**
    - `AdminCustomers.tsx` ignores `DB.getCustomers()` (`profiles`) and aggregates `DB.getOrders()` by email (hiding 0-order users and counting unpaid/failed orders in spend).
    - `AdminAnalytics.tsx` sums pre-discount `item.total_price` across `DELIVERED|CONFIRMED|PROCESSING` orders while `stats.totalRevenue` sums `total_amount` for `DELIVERED` only.
    - `AdminReports.tsx` calls `DB.exportReportCSV` which fails to escape quotes, returns `'Report Data Empty'` for `'customers'`, and duplicates `orders` for `sales`.
    - All admin pages hardcode `'Store Admin'` in audit logs instead of the logged-in admin's name/email.
    - No Payments/Refunds management screen exists (`payments` collection is unviewed in Admin).

---

## 8. Security Audit

> **Credential Safety:** No secret values, API keys, private keys, or passwords are included in this report.

| Finding | Affected Component | Severity |
| :--- | :--- | :--- |
| **Client-Controlled `redeemedPoints` Discount Bypass** | `server/orderValidator.js:50, 169-175` | **Critical** |
| **Unknown `product_id` Trusts Client `unit_price`** | `server/orderValidator.js:86-103` | **Critical** |
| **Incomplete Razorpay Signature & Capture Verification** | `server/routes/paymentRoutes.js:393-465`, `RazorpayProvider.js:178-234` | **Critical** |
| **Unauthenticated Simulator Endpoint Active Whenever `NODE_ENV !== 'production'`** | `server/routes/paymentRoutes.js:549-598`, `server/providers/index.js:17-20` | **Critical** |
| **Client-Writable `loyalty_points` in Firestore Rules** | `firestore.rules:50-55` | **Critical** |
| **Client-Side Direct COD Order Creation Without Amount/Status Validation** | `src/pages/Checkout.tsx:446-468`, `firestore.rules:64-68` | **High** |
| **Unauthenticated Express Payment Endpoints & IDOR (`userId`, `existingOrderId`, `/status/:orderId`)** | `server/routes/paymentRoutes.js` | **High** |
| **Unfiltered `getDocs` Queries Blocked by `firestore.rules` -> Silent `localStorage` Fallback** | `src/services/firebaseDb.ts:147, 552`, `firestore.rules:64-68, 93-95` | **High** |
| **Permissive `cors({ origin: '*' })` & Missing Rate Limiting** | `server/index.js:18-24`, `server/routes/paymentRoutes.js` | **High** |
| **Hardcoded Admin Password in Provisioning Script** | `scripts/createAdminUser.cjs:19-20` | **High** |
| **Missing `user_id` on `payments` Docs & Permissive `notifications` Create Rule** | `server/routes/paymentRoutes.js:104, 224`, `firestore.rules:71-74, 95` | **Medium** |
| **Public `/order-confirmation/:orderId` Route Exposes Customer PII (When Readable)** | `src/App.tsx:110`, `src/pages/OrderConfirmation.tsx` | **Medium** |
| **Overly Permissive Reads on `reviews` & `coupons` + Unauthenticated `customer_support` Spam** | `firestore.rules:34-37, 77-89` | **Medium** |
| **Raw `err.message` Returned in HTTP 500 Responses** | `server/index.js:55`, `server/routes/paymentRoutes.js:482, 596` | **Medium** |
| **`.gitignore` Misses `android/app/google-services.json`, `*.jks`/`*.keystore`, `.env.*`** | `.gitignore:20-26` | **Medium** |
| **Android `allowBackup="true"` & Unencrypted LocalStorage Session Persistence** | `android/app/src/main/AndroidManifest.xml:5`, `AuthContext.tsx` | **Low** |
| **SQL Injection Risks** | N/A for active app (Firestore/NoSQL used; legacy `supabase/*.sql` unused) | **Info** |
| **XSS Risks** | React JSX auto-escaping used throughout; no `dangerouslySetInnerHTML` found. `phoneAuth.ts:113` lacks `try/catch` around `decodeURIComponent` (`URIError` crash risk). | **Low** |

---

## 9. Performance Audit

1. **Large Monolithic JS Bundle (`dist/assets/index-BgrhxR_6.js` = `1,260,892` bytes / ~1.26 MB raw; `334.93 kB` gzipped):** Zero `React.lazy()` / `Suspense` route splitting in `src/App.tsx`; all 17 admin pages, Firebase SDKs, and customer pages load on first visit.
2. **Unoptimized Static Images (`public/`):**
   - `public/official-logo.png`: `780,892` bytes (~781 KB) rendered on `SplashScreen.tsx`.
   - `public/images/products/*.jpg`: 6 files ranging from `456 KB` to `653 KB` each (`~3.52 MB` total) without WebP/AVIF or responsive `srcset`.
   - Duplicate logo files (`logo.png` and `logo-transparent.png`, `126,700` bytes each) plus `admin-logo-cropped.png` (`241,441` bytes).
3. **Unbounded Firestore Collection Reads & Polling:**
   - Every list view calls `getDocs(collection(...))` with no `.limit()`, pagination, or server-side `where()` queries.
   - `AdminLayout.tsx:22-32` polls the full `notifications` collection every `10s`.
   - `Header.tsx`, `Home.tsx`, `Products.tsx`, and `ProductDetails.tsx` each re-fetch all `products` independently on mount; `Footer.tsx` and `WhatsAppFloatingButton.tsx` both independently fetch `business_settings`.
4. **Scroll Listener Re-Binding (`Header.tsx:24-39`):** `[lastScrollY]` dependency tears down and re-attaches the `window` scroll listener on every scroll event.
5. **Memory Leak in CSV Export (`src/utils/exportCSV.ts`):** Creates `URL.createObjectURL(blob)` without calling `URL.revokeObjectURL(url)`.
6. **Capacitor / Mobile Performance:** `android/app/src/main/assets/public/` contains stale assets (`index-2f2KA8pj.js`) from a prior build, and relative `/api/payment` requests will fail in standalone mobile WebView.

---

## 10. UI/UX Audit

- **Visual Consistency & Color System:** Warm artisanal palette (`#FAF9F6` cream, `#8C3B1B` terracotta, `#1C1917` stone) on the storefront paired with a clean slate SaaS theme (`#F8FAFC`, `slate-900`) in Admin. However, brand naming varies (`"VIJAYRATH PREMIUM DELIGHT"`, `"DELITE"`, `"Delights"`), contact details/hours/cities conflict across `Header`, `Footer`, `CustomerCare`, `InvoiceModal`, and `AddressManagement`, and `WhatsAppFloatingButton` uses Gujarati text on an otherwise English UI.
- **Typography & Spacing:** Uses `Inter`, `Noto Sans Gujarati`, and `JetBrains Mono` from Google Fonts. Heavy reliance on micro-text (`text-[7px]`–`text-[10px]`) and low-contrast `text-stone-400` on white reduces legibility.
- **Mobile Responsiveness:** Storefront grids adapt cleanly (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`), **except** the main header navigation (`lg:flex`) and header search (`md:flex`) vanish on mobile/tablet without a hamburger drawer or mobile search bar.
- **Accessibility Gaps:** Clickable `<div>` cards (`UpiIntentSelector.tsx`, `LocationSelector.tsx`) lack keyboard access (`role`, `tabIndex`, `onKeyDown`); modals lack `role="dialog"`, `aria-modal`, Escape handling, and focus trapping; `<label>` elements lack `htmlFor`/`id`; icon-only buttons lack `aria-label`.
- **Feedback & Usability:** `index.css` disables all CSS animations/transitions (`animation: none !important`), freezing loading spinners (`animate-spin`). Extensive use of `window.alert()` / `window.confirm()` instead of non-blocking toasts.

---

## 11. Test Execution Results

| Check / Tool | Command / Target | Outcome | Details |
| :--- | :--- | :--- | :--- |
| **TypeScript Type Check** | `npx tsc -p tsconfig.app.json --noEmit` | **FAIL (Exit 2)** | 1 error: `src/components/CorporateBulkModal.tsx(33,9): error TS2353` (`user_name` not in `Omit<SupportTicket, "id" \| "created_at" \| "status">`). |
| **Linter (Oxlint)** | `npm run lint` | **PASS (0 errors, 81 warnings)** | 82 files checked in 108ms (`no-unused-vars`, `react-hooks/exhaustive-deps`, `only-export-components`, `set-state-in-effect`, `react/purity`). |
| **Backend Syntax Check** | `node --check server/*.js` | **PASS (Exit 0)** | `server/index.js`, `paymentRoutes.js`, `orderValidator.js`, `dbAdapter.js` valid ES modules. |
| **Firestore Read Verification** | `node scripts/verifyFirestore.cjs` | **PASS (Exit 0)** | Connected to `vijayrath-8b406`: `categories` (6), `products` (4), `business_settings` (1), `coupons` (2), `delivery_pincodes` (4), `faqs` (3). |
| **Live HTTP Probes (`localhost:5173`)** | `GET /`, `/api/health`, `/api/payment/config`, `/api/payment/status/nonexistent_test_id` | **PASS** | `/` -> `200`; `/api/health` -> `healthy`; `/api/payment/config` -> `SIMULATED`; unknown order status -> `404`. |
| **Unit / Integration Test Framework** | `package.json` `scripts`, `*.test.*` / `*.spec.*` | **MISSING** | No Vitest/Jest/Playwright/Supertest suite or `npm test` script exists (only template Java files in `android/`). |
| **Payment Integration Script** | `scripts/testPaymentIntegration.js` | **NOT EXECUTED** | Static review shows 18 assertions (`assert`), none calling Express HTTP endpoints, and Test 6 mutates live Firestore (`ServerDB.createOrder`). |
| **Live Browser E2E QA** | `browser` subagent on `http://localhost:5173/` | **BLOCKED** | Chrome DevTools connection failed (`DevToolsActivePort` ENOENT). |

### Critical Automated Tests Recommended to Create
1. **API Security & Order Validator Suite (Supertest + Vitest):** Verify unknown `product_id` rejection, `redeemedPoints` tampering rejection, coupon expiry/usage limits, `₹0` shipping fee preservation, `/verify-signature` order-ID/amount/capture validation, and auth middleware enforcement.
2. **E2E Checkout & Admin Lifecycle Suite (Playwright):** Verify catalog browsing, cart state, Login -> Checkout -> Order Confirmation, stock decrement, and Admin order status updates + invoice printing (`A4` & `THERMAL`).
3. **Firestore Security Rules Unit Tests (`@firebase/rules-unit-testing`):** Verify customers cannot escalate `role` or `loyalty_points`, cannot read other users' orders/addresses, and cannot forge paid orders.

---

## 12. Identified Bugs

### Critical Severity
1. **Unauthenticated `redeemedPoints` Price-Tampering Vulnerability**  
   - **Affected Module:** `server/orderValidator.js` (`lines 50, 169-175`)  
   - **Actual Behavior:** Any request body can supply `redeemedPoints: 999999` without authentication or balance checks, reducing any order total to `₹1` (+ shipping).  
   - **Expected Behavior:** Only authenticated users can redeem points verified transactionally against `profiles/{uid}.loyalty_points` on the server.  
   - **Severity:** Critical  
   - **Recommended Solution:** Verify Firebase ID token on Express routes, read `loyalty_points` from Firestore for `req.user.uid`, and deduct points inside a Firestore transaction on order confirmation.

2. **Unknown `product_id` Falls Back to Client-Supplied Price**  
   - **Affected Module:** `server/orderValidator.js` (`lines 86-103`)  
   - **Actual Behavior:** If `item.product_id` is absent from Firestore `products` and `CATALOG_FALLBACK`, the validator accepts `Number(item.unit_price) || 100` from the client.  
   - **Expected Behavior:** Unrecognized, unavailable (`is_available === false`), or soft-deleted (`is_deleted === true`) products must throw a validation error (`400`).  
   - **Severity:** Critical  
   - **Recommended Solution:** Reject any item not found in authoritative catalog data or marked unavailable/deleted; remove `CATALOG_FALLBACK` reliance in production.

3. **Incomplete Razorpay Signature, Order-Binding, Amount & Capture Verification**  
   - **Affected Module:** `server/routes/paymentRoutes.js` (`lines 393-465`), `server/providers/RazorpayProvider.js` (`lines 178-234`)  
   - **Actual Behavior:** `/verify-signature` does not verify `razorpayOrderId === order.gateway_order_id` or `verification.amount >= order.total_amount`, and marks orders `PAID` even if `verification.isCaptured === false` or Razorpay payment fetch fails.  
   - **Expected Behavior:** Signature must match `order.gateway_order_id`, payment amount must match `order.total_amount`, and payment status must be `captured` before marking `PAID`.  
   - **Severity:** Critical  
   - **Recommended Solution:** Enforce strict equality on `order.gateway_order_id`, currency, amount, and `verification.isCaptured === true` before calling `ServerDB.markPaymentSuccessful`.

4. **Unauthenticated Payment Simulator Endpoint Active Whenever `NODE_ENV !== 'production'`**  
   - **Affected Module:** `server/routes/paymentRoutes.js` (`lines 549-598`), `server/providers/index.js` (`lines 17-20`)  
   - **Actual Behavior:** `POST /api/payment/simulate-completion` requires no auth and marks any `orderId` as `PAID` unless `NODE_ENV === 'production'` is explicitly set.  
   - **Expected Behavior:** Simulation must be completely disabled unless explicitly in local dev with `SIMULATED` provider active, and never reachable when Razorpay keys are configured.  
   - **Severity:** Critical  
   - **Recommended Solution:** Restrict `/simulate-completion` to `provider.getMode() === 'SIMULATED'` AND `ENABLE_DEV_PAYMENT_SIMULATOR === 'true'` AND `NODE_ENV === 'development'`, or remove from production router entirely.

5. **Client Can Arbitrarily Modify `loyalty_points` in Firestore Rules**  
   - **Affected Module:** `firestore.rules` (`lines 50-55`)  
   - **Actual Behavior:** Update rule on `profiles/{userId}` locks `role` equality but leaves `loyalty_points` unrestricted.  
   - **Expected Behavior:** Only Admins or server Admin SDK should mutate `loyalty_points`.  
   - **Severity:** Critical  
   - **Recommended Solution:** Require `request.resource.data.loyalty_points == resource.data.loyalty_points` on customer profile updates (and `== 0` on create).

6. **Unfiltered Firestore `orders` & `notifications` Queries Blocked for Customers (Silent `localStorage` Fallback)**  
   - **Affected Module:** `src/services/firebaseDb.ts` (`lines 147-148, 552-553, 589-597`), `src/services/db.ts` (`lines 188-195, 635-655`), `firestore.rules` (`lines 64-68, 93-95`)  
   - **Actual Behavior:** Client calls `getDocs(collection(firestore, 'orders'))` and `getDocs(collection(firestore, 'notifications'))` without `where('user_id', '==', uid)`, which Firestore rejects with `permission-denied` for customers; `firebaseDb.ts` catches and returns `[]`, causing `db.ts` to silently read empty/stale `localStorage`.  
   - **Expected Behavior:** Queries must filter by `where('user_id', '==', userId)` (and `where('recipient_type', '==', 'CUSTOMER')`) to satisfy Firestore rules and return real user data.  
   - **Severity:** Critical  
   - **Recommended Solution:** Scope customer Firestore queries with `where('user_id', '==', userId)` and propagate Firestore errors explicitly instead of falling back to `localStorage`.

7. **Client-Side COD Order Creation Without Server Validation or Inventory Deduction**  
   - **Affected Module:** `src/pages/Checkout.tsx` (`lines 446-468`), `firestore.rules` (`line 66`), `server/dbAdapter.js`, `src/services/firebaseDb.ts`  
   - **Actual Behavior:** COD orders are written directly from the browser to Firestore without `firestore.rules` validating `total_amount`/`status`/`payment_status`, and neither COD nor online checkout decrements product/variant stock.  
   - **Expected Behavior:** All orders (including COD) must be validated server-side with atomic stock checks and stock deduction, and stock restored on cancellation.  
   - **Severity:** Critical  
   - **Recommended Solution:** Route COD order creation through an authenticated Express endpoint (`POST /api/orders/cod`) using `validateAndRecalculateOrder` + Firestore `runTransaction` to decrement variant stock atomically, and restrict client `orders` writes in `firestore.rules`.

### High Severity
8. **Products Created in Admin Have No `slug` -> Storefront 404**  
   - **Affected Module:** `src/pages/admin/AdminProducts.tsx` (`lines 97-100`), `src/services/firebaseDb.ts` (`lines 271-282`), `src/pages/ProductDetails.tsx` (`line 49`)  
   - **Actual Behavior:** Saving a new product in Firebase mode omits `slug`; opening the product navigates to `/products/undefined` ("Product Not Found").  
   - **Expected Behavior:** Auto-generate a unique URL-safe `slug` from product name (and category name) on save if missing.  
   - **Severity:** High  
   - **Recommended Solution:** Generate and persist unique `slug` in `AdminProducts` / `firebaseDb.saveProduct` (and `saveCategory`).

9. **Broken "Write Review" Link in `OrderDetails.tsx`**  
   - **Affected Module:** `src/pages/user/OrderDetails.tsx` (`line 198`)  
   - **Actual Behavior:** Links to `/products/${item.product_id}`, but `ProductDetails.tsx` looks up by `slug`, causing `"Product Not Found"`.  
   - **Expected Behavior:** Link to the product's `slug` (or support lookup by either `slug` or `id` in `DB.getProductBySlug`).  
   - **Severity:** High  
   - **Recommended Solution:** Store `product_slug` on `OrderItem` and/or fallback to `getProductById` in `ProductDetails.tsx`.

10. **A4 Tax Invoice Prints a Blank Page**  
    - **Affected Module:** `src/index.css` (`lines 122-129`), `src/components/InvoiceModal.tsx` (`lines 136, 324`)  
    - **Actual Behavior:** `@media print` hides everything except `#thermal-pos-receipt`, which is only attached in `THERMAL` mode.  
    - **Expected Behavior:** Both `A4` Tax Invoice and `THERMAL` receipt should print cleanly.  
    - **Severity:** High  
    - **Recommended Solution:** Add a shared print container selector (e.g., `#printable-invoice-area`) around the active invoice layout in `InvoiceModal.tsx` and target it in `@media print`.

11. **Unauthenticated Payment Endpoints, Permissive CORS & Missing Rate Limiting**  
    - **Affected Module:** `server/index.js` (`lines 18-24`), `server/routes/paymentRoutes.js`  
    - **Actual Behavior:** Payment endpoints accept arbitrary `userId`/`existingOrderId`, expose any order's status via `GET /status/:orderId`, allow `origin: '*'`, and have no rate limiting.  
    - **Expected Behavior:** Endpoints should verify Firebase ID tokens, enforce order ownership, restrict CORS to allowed origins, and apply rate limiting.  
    - **Severity:** High  
    - **Recommended Solution:** Add Firebase Admin `verifyIdToken` middleware, `cors` origin allowlist via `.env`, and `express-rate-limit`.

12. **`CorporateBulkModal` TypeScript Build Failure & False Success on Error**  
    - **Affected Module:** `src/components/CorporateBulkModal.tsx` (`lines 32-46`)  
    - **Actual Behavior:** Passes `user_name`, `user_email`, `user_phone` (invalid keys on `SupportTicket`, failing `tsc --noEmit`), and sets `submitted = true` in `catch`.  
    - **Expected Behavior:** Pass `name`, `email`, `phone`, `subject`, `message` and display an error banner if submission fails.  
    - **Severity:** High  
    - **Recommended Solution:** Align payload keys with `SupportTicket` and render an error message on catch instead of `setSubmitted(true)`.

13. **Notification Field Mismatch Between Express Server & Client/Rules**  
    - **Affected Module:** `server/dbAdapter.js` (`lines 362-383`), `src/services/firebaseDb.ts` (`lines 129-167`), `firestore.rules` (`lines 93-100`)  
    - **Actual Behavior:** `dbAdapter.js` writes `recipient_user_id` and `read: false`, while `firebaseDb.ts` and `firestore.rules` expect `user_id` and `is_read`.  
    - **Expected Behavior:** Both server and client must use `user_id` and `is_read`.  
    - **Severity:** High  
    - **Recommended Solution:** Update `server/dbAdapter.js` to write `user_id` and `is_read`.

14. **`payments` Documents Missing `user_id` & Broken Webhook Fallback Lookup**  
    - **Affected Module:** `server/routes/paymentRoutes.js` (`lines 104-116, 224-239, 517`)  
    - **Actual Behavior:** `payments` docs omit `user_id` (breaking `firestore.rules:72`), and line 517 calls `ServerDB.getPayment(event.gatewayQrId)` with a QR ID instead of document ID `pay_att_*`.  
    - **Expected Behavior:** Persist `user_id` on `payments` and query by `gateway_qr_id` / `gateway_order_id`.  
    - **Severity:** High  
    - **Recommended Solution:** Include `user_id: validatedData.userId || null` in `ServerDB.createPayment` and implement `ServerDB.getPaymentByGatewayQrId`.

15. **Order Status History & Admin Notes Dropped in Firestore**  
    - **Affected Module:** `src/services/firebaseDb.ts` (`lines 526-547, 599-612, 842-860`)  
    - **Actual Behavior:** `createOrder` omits `status_history`; `updateOrderStatus` drops `notes`/`changedBy` and never appends to `status_history`.  
    - **Expected Behavior:** Initialize `status_history` on creation and append `{ status, changed_by, notes, timestamp }` on every transition.  
    - **Severity:** High  
    - **Recommended Solution:** Update `firebaseDb.ts` and `dbAdapter.js` to maintain `status_history` using `arrayUnion` or transactional reads.

16. **Disconnection Between `AdminDelivery` Pricing, `Cart`, `Checkout`, and `orderValidator`**  
    - **Affected Module:** `src/pages/admin/AdminDelivery.tsx`, `src/pages/Cart.tsx` (`line 35`), `src/context/CartContext.tsx` (`line 196`), `src/pages/Checkout.tsx` (`line 252`), `server/orderValidator.js` (`lines 154-166`), `src/services/db.ts` (`lines 558-602, 1103`)  
    - **Actual Behavior:** Free shipping thresholds conflict (`₹250` banner vs `₹500` calculation), `orderValidator` turns `₹0` pincode delivery into `₹40` (`|| 40`) and checks `is_serviceable` instead of `is_active`, `db.ts` approves any 6-digit Indian pincode, `AdminDelivery` prevents saving `0` radius (`|| 4.0`), and `db.ts:1103` hardcodes `maxRadius = 0`.  
    - **Expected Behavior:** Single consistent shipping/serviceability rule shared between UI, client DB, and server validator.  
    - **Severity:** High  
    - **Recommended Solution:** Centralize shipping/pincode rules in `business_settings` + `delivery_pincodes` using nullish coalescing (`??`) and `is_active`.

17. **Global CSS Disables All Loading Spinners & Transitions**  
    - **Affected Module:** `src/index.css` (`lines 25-30`)  
    - **Actual Behavior:** `*, *::before, *::after { animation: none !important; transition: none !important; }` freezes `animate-spin` loading icons and smooth scroll across the whole app.  
    - **Expected Behavior:** Animations should run normally (respecting `@media (prefers-reduced-motion: reduce)` if desired).  
    - **Severity:** High  
    - **Recommended Solution:** Remove the blanket `!important` override and scope reduced-motion rules properly.

18. **Unreachable `UPI_QR` Option & Stale/Duplicate Orders on Retry**  
    - **Affected Module:** `src/components/payment/UpiIntentSelector.tsx`, `src/pages/Checkout.tsx` (`lines 292, 405-441`), `server/routes/paymentRoutes.js` (`lines 55-61, 178-184`)  
    - **Actual Behavior:** `UpiIntentSelector` never exposes `'UPI_QR'`; retrying `ONLINE` payment creates duplicate pending orders; reusing `existingOrderId` leaves stale items/totals on the Firestore order doc.  
    - **Expected Behavior:** Expose QR option (or remove dead code), track pending `orderId` for `ONLINE` retries, and update the existing pending order's `items`/`total_amount` if cart changed.  
    - **Severity:** High  
    - **Recommended Solution:** Store `pendingOrderId` across payment attempts and update pending order fields before creating a new gateway order/QR.

### Medium Severity
19. **Quick-Add Null Variant Crash & Variant Stock Mismatch**  
    - **Affected Module:** `src/pages/Home.tsx` (`line 68`), `src/components/Header.tsx` (`line 77`), `src/context/CartContext.tsx` (`lines 94-124`), `src/components/ProductCard.tsx` (`lines 77-79`), `src/pages/ProductDetails.tsx` (`line 356`)  
    - **Actual Behavior:** Null `variant` crashes `addToCart`; `ProductCard` checks total `product.stock_quantity` instead of `selectedVariant.stock`; `ProductDetails` lets quantity exceed `selectedVariant.stock`.  
    - **Expected Behavior:** Guard null variants, check and cap against `selectedVariant.stock`.  
    - **Severity:** Medium  
    - **Recommended Solution:** Guard `if (!variant) return;` in `addToCart` and bind stock checks to `selectedVariant.stock`.

20. **`AdminProducts` Edits Omit Price, Stock, Flags & Variant Sync**  
    - **Affected Module:** `src/pages/admin/AdminProducts.tsx` (`lines 60-62, 278-443`)  
    - **Actual Behavior:** Modal lacks inputs for base `price`, `discount_price`, `stock_quantity`, `is_available`, `is_featured`, `is_popular`, `is_new`, food specs, and variant `discount_price`, causing product-level KPIs and catalog sorting (`Products.tsx:85-86`) to go out of sync with variants.  
    - **Expected Behavior:** Full product/variant fields editable and `stock_quantity` / base `price` automatically synced with variants on save.  
    - **Severity:** Medium  
    - **Recommended Solution:** Add fields to the product modal and recompute `stock_quantity` / default `price` from `variants` on save.

21. **Coupon Usage Never Tracked & Expiry/Limit Ignored on Server**  
    - **Affected Module:** `src/pages/admin/AdminCoupons.tsx`, `server/orderValidator.js` (`lines 138-151`), `server/dbAdapter.js`, `src/services/firebaseDb.ts`  
    - **Actual Behavior:** `used_count` never increments; server ignores `expiry_date`, `is_deleted`, and `usage_limit`; Admin Coupons lacks Edit, Delete, `is_active`, `expiry_date`, and `max_discount_amount` controls.  
    - **Expected Behavior:** Validate all coupon constraints server-side, atomically increment `used_count` on order completion, and provide full Admin CRUD.  
    - **Severity:** Medium  
    - **Recommended Solution:** Add full validation + `FieldValue.increment(1)` on order creation/payment and complete `AdminCoupons` UI.

22. **`AdminInventory` Variantless Product Omission & Wrong `change_quantity` Log**  
    - **Affected Module:** `src/pages/admin/AdminInventory.tsx` (`line 141`), `src/services/firebaseDb.ts` (`lines 308-337`)  
    - **Actual Behavior:** Variantless products aren't rendered in the table, `firebaseDb.ts` calculates `change_quantity` using total product stock instead of the specific variant's previous stock, and omits `variant_label`.  
    - **Expected Behavior:** Support variantless products and log accurate per-variant delta and `variant_label`.  
    - **Severity:** Medium  
    - **Recommended Solution:** Fix delta calculation to use `targetVariant.stock` and store `variant_label`.

23. **Broken `/status/:orderId` Polling for Standard Razorpay Orders**  
    - **Affected Module:** `server/routes/paymentRoutes.js` (`lines 329-338`)  
    - **Actual Behavior:** If `gatewayQrId` is empty (standard Razorpay order), `/status/:orderId` returns `PENDING` without querying Razorpay.  
    - **Expected Behavior:** Fallback to querying Razorpay `orders/{gateway_order_id}/payments` when `gatewayQrId` is absent.  
    - **Severity:** Medium  
    - **Recommended Solution:** Implement order status lookup on `RazorpayProvider` using `gateway_order_id`.

24. **`payment.failed` Webhook Can Overwrite Already-Paid Orders**  
    - **Affected Module:** `server/routes/paymentRoutes.js` (`lines 531-535`)  
    - **Actual Behavior:** Updates order `payment_status` to `'FAILED'` without checking if `order.payment_status === 'PAID'`.  
    - **Expected Behavior:** Never downgrade an already `PAID` order on out-of-order failure webhooks.  
    - **Severity:** Medium  
    - **Recommended Solution:** Guard `if (order && order.payment_status !== 'PAID')` before marking `FAILED`.

25. **`AdminCustomers` & `AdminAnalytics` & `AdminReports` Data Discrepancies**  
    - **Affected Module:** `src/pages/admin/AdminCustomers.tsx`, `AdminAnalytics.tsx`, `AdminReports.tsx`, `src/services/db.ts` (`lines 1221-1246`)  
    - **Actual Behavior:** `AdminCustomers` ignores `profiles` and counts unpaid/failed orders in spend; `AdminAnalytics` uses pre-discount item totals across 3 statuses while `stats.totalRevenue` uses `DELIVERED` `total_amount`; `DB.exportReportCSV` doesn't escape CSV quotes and fails on `'customers'`.  
    - **Expected Behavior:** Query `profiles` for customers, exclude unpaid orders from revenue/spend, use uniform revenue definitions, and use `exportToCSV` with formula/quote escaping.  
    - **Severity:** Medium  
    - **Recommended Solution:** Unify revenue metrics and migrate `AdminReports` to a hardened `exportToCSV`.

26. **Stale Capacitor Android Assets & Broken Relative API Calls in APK**  
    - **Affected Module:** `android/app/src/main/assets/public/index.html`, `src/services/paymentApi.ts` (`line 117`), `android/app/src/main/AndroidManifest.xml`  
    - **Actual Behavior:** Android bundle (`index-2f2KA8pj.js`) lags behind `dist/` (`index-BgrhxR_6.js`), relative `/api/payment` fails inside Capacitor WebView, and location permissions are missing from `AndroidManifest.xml`.  
    - **Expected Behavior:** Configurable `VITE_API_BASE_URL`, synced Capacitor assets, and declared permissions.  
    - **Severity:** Medium  
    - **Recommended Solution:** Use `import.meta.env.VITE_API_BASE_URL || '/api/payment'`, add location permissions if GPS is kept, and run `npx cap sync android` after builds.

27. **Step 1 vs Step 2 Validation Split & Missing `address_line2` Input**  
    - **Affected Module:** `src/pages/Checkout.tsx` (`lines 122-173`), `src/pages/user/AddressManagement.tsx` (`lines 19, 100-193`)  
    - **Actual Behavior:** Checkout Step 1 skips `email` validation then fails on Step 2 with `alert()`; `AddressManagement` has `address_line2` in state/cards but no input field; `Checkout.tsx` summary lacks `product.price` fallback (`lines 890, 1020`).  
    - **Expected Behavior:** Validate `email` in Step 1, include `address_line2` input, and unify price calculation.  
    - **Severity:** Medium  
    - **Recommended Solution:** Add `email` validation in `handleProceedToPayment` and add `address_line2` field in `AddressManagement`.

28. **Hardcoded Store Contact/Legal/Delivery Data Ignores `AdminSettings`**  
    - **Affected Module:** `src/components/InvoiceModal.tsx`, `src/pages/CustomerCare.tsx`, `src/pages/ProductDetails.tsx`, `src/pages/admin/AdminSettings.tsx`  
    - **Actual Behavior:** `InvoiceModal`, `CustomerCare`, and `ProductDetails` hardcode store phone, email, address, GSTIN, FSSAI, and hours instead of reading `business_settings`; `meta_title`/`meta_description` are never applied to `<head>`.  
    - **Expected Behavior:** Read `DB.getBusinessSettings()` dynamically and update `document.title` / meta tags.  
    - **Severity:** Medium  
    - **Recommended Solution:** Consume `business_settings` in `InvoiceModal` and `CustomerCare` (via shared context/cache).

### Low Severity
29. **Missing Mobile Navigation & Search in `Header.tsx`** (`src/components/Header.tsx:251, 278` — hidden below `md`/`lg` with no drawer).
30. **`AdminOrders` URL Search Sync & Phone Search Gap** (`src/pages/admin/AdminOrders.tsx:18, 107-116` — `useState(initialSearch)` doesn't react to `searchParams` updates; `customer_phone` not searched).
31. **Hardcoded `'4.9'` Rating & `+3 Days` Delivery ETA** (`src/pages/ProductDetails.tsx:426, 503-512`).
32. **`OrderConfirmation` WhatsApp Share Targets Customer Phone** (`src/pages/OrderConfirmation.tsx:38-52`).
33. **`UserProfile` Ignores Failed Update Return Value** (`src/pages/user/UserProfile.tsx:19-21`).
34. **`AdminProfile` Initial State Not Synced & Missing Audit Log** (`src/pages/admin/AdminProfile.tsx:7-8`).
35. **`phoneAuth.ts` Unguarded `decodeURIComponent`** (`src/utils/phoneAuth.ts:113` — throws `URIError` on malformed `%` query param).
36. **`WhatsAppFloatingButton` Overlaps Checkout CTA on Mobile** (`src/components/WhatsAppFloatingButton.tsx:26-28`).
37. **`exportCSV.ts` Missing `URL.revokeObjectURL` & Formula Escaping** (`src/utils/exportCSV.ts:39-44`).
38. **Hardcoded `"Razorpay Test Mode"` Badge & `RazorpayProvider` Fallback VPA** (`src/pages/Checkout.tsx:990`, `server/providers/RazorpayProvider.js:100`).

---

## 13. Missing Features

- **Customer-Facing:**
  - Mobile navigation drawer & mobile search bar.
  - Guest checkout or optional email/password customer login alongside Phone OTP.
  - Customer order cancellation & return/refund request flow (`MyOrders` / `OrderDetails`).
  - Customer Notification Center UI (`Header`/`ProfileDropdown`).
  - Wishlist / Save for later.
  - Edit saved addresses & toggle default address (`AddressManagement`).
  - Catalog pagination, price-range/weight/tag filters, and a proper 404 Not Found page.
  - Invoice print button on `OrderConfirmation.tsx`.
- **Admin Dashboard:**
  - Payments & Refunds management screen (plus marking COD orders `PAID`).
  - Image upload to Firebase Storage (instead of raw URL strings) + category images + secondary gallery images.
  - Full CRUD for Coupons (edit/toggle/delete/expiry), FAQs (delete/order/toggle), Pincodes (edit/delete/toggle), Support replies (`admin_response`), and Product flags/pricing.
  - Real `profiles` Customer Directory & customer detail drawer.
  - Granular Admin RBAC & Admin user management.
  - Server-side paginated queries & audit log JSON diff viewer.
- **DevOps & Quality:**
  - Automated unit, integration, Firestore rules, and E2E test suites (`vitest`, `supertest`, `playwright`).
  - Hosting/deployment configs (`firebase.json`, `firestore.indexes.json`, `vercel.json`, CI/CD pipeline).

---

## 14. Technical Debt

1. **Orphaned Supabase Footprint:** Unused `@supabase/supabase-js` dependency (`package.json`), stub `src/lib/supabase.ts`, and 3 legacy SQL files (`supabase/*.sql`) confuse architecture ownership.
2. **Duplicated/Divergent Seed & Fallback Data:** Three inconsistent product/coupon/pincode datasets across `src/services/mockData.ts`, `scripts/setupFirebase.cjs`, and `server/orderValidator.js`.
3. **Unmounted/Unused Modules:** `src/context/LocationContext.tsx`, `src/components/VijayrathLogo.tsx`, `FirebaseDatabaseService.syncUserProfile`, and `CouponUsage` type are dead code.
4. **Inconsistent Brand & Business Copy:** Store name, domain (`vijayrathfood.com` vs `vijayrathfoods.com`), support emails, operating hours, and default cities (Gandhinagar vs Indore) differ across components.
5. **81 Oxlint Warnings & Unused Code:** Unused imports/variables (`CreditCard`, `CheckCircle`, `orderBy`, `PaymentProvider`, unused catch bindings), `Date.now()` in render (`ProductDetails.tsx:426`), and `useEffect` dependency gaps (`Checkout.tsx:89`).
6. **Alert/Confirm Dialogs:** Blocking `window.alert()` / `window.confirm()` used across cart, checkout, orders, and admin CRUD instead of a unified toast/modal system.
7. **Outdated Documentation:** `docs/UPI_QR_PAYMENT_INTEGRATION_GUIDE.md` references unimplemented features (server stock checks, 28 assertions, polling backoff, test mode banner).
8. **Node.js Runtime Warning:** Host runs Node `20.18.0` while Vite 8 recommends `20.19+` or `22.12+`.

---

## 15. Recommended Improvements

### Immediate Pre-Production Blockers (P0)
1. **Harden Backend APIs & Order Validation:** Add Firebase ID token verification middleware (`admin.auth().verifyIdToken`) on `/api/payment/*`; enforce strict server-only product/price/coupon/pincode lookup (no client `unit_price` fallback); remove unauthenticated `redeemedPoints` subtraction; enforce `order.gateway_order_id`, exact `amount`, and `status === 'captured'` in `/verify-signature`; lock down `/simulate-completion`; route COD orders through an authenticated backend endpoint.
2. **Atomic Inventory & Coupon Transactions:** Use Firestore `runTransaction` to validate and decrement `variants[].stock` / `stock_quantity` and increment `coupons.used_count` on order placement, and restore stock on order cancellation.
3. **Fix Firestore Queries & Security Rules:** Replace unfiltered client `getDocs` calls on `orders` and `notifications` with `where('user_id', '==', uid)` queries; lock `loyalty_points` and COD `orders` creation in `firestore.rules`; fix `dbAdapter.js` notification keys (`user_id`, `is_read`) and include `user_id` on `payments` docs; eliminate silent `localStorage` fallback when Firestore is configured.
4. **Fix Critical Build/Print/Routing Bugs:** Fix `CorporateBulkModal.tsx` TS error (`TS2353`); fix A4 invoice `@media print` CSS; fix `OrderDetails.tsx` review link (`slug`); auto-generate `slug` in `AdminProducts`/`AdminCategories`; remove the blanket `animation: none !important` rule in `src/index.css`; remove hardcoded credentials from `scripts/createAdminUser.cjs` (and rotate if previously committed/shared).

### High-Impact Stability & Performance (P1)
5. **Code Splitting & Shared Data Context:** Use `React.lazy()` + `Suspense` for `/admin/*` and secondary pages to split the `1.26 MB` JS bundle; introduce shared store/catalog caching so `Header`, `Home`, `Products`, and `Footer` stop duplicating Firestore reads.
6. **Optimize Media Assets:** Compress/convert `official-logo.png` (`781 KB`) and `public/images/products/*.jpg` (`~3.5 MB`) to WebP under `50–100 KB` each, remove duplicate `logo.png`, and add `width`/`height` + `loading="lazy"`.
7. **Complete Admin & Checkout Parity:** Unify free-delivery threshold & distance rules across `Cart`, `CartContext`, `Checkout`, `AdminDelivery`, and `orderValidator`; expose or remove `UPI_QR`; prevent duplicate `ONLINE` retry orders; complete `AdminProducts`, `AdminCoupons`, `AdminFAQs`, `AdminSupport`, and `AdminCustomers`.

### Polish, Testing & Mobile Readiness (P2)
8. **Accessibility & Mobile UX:** Add mobile navigation drawer + search in `Header.tsx`, fix contrast and `<label htmlFor>` pairings, add ARIA roles/keyboard support to modals and custom selectors, replace `alert()`/`confirm()` with toast notifications.
9. **Automated Test Suite:** Add Vitest + Supertest tests for `orderValidator` / `paymentRoutes`, Firestore rules tests, and Playwright E2E checkout tests.
10. **Capacitor & Deployment Hygiene:** Add `VITE_API_BASE_URL`, expand `.gitignore` (`google-services.json`, keystores, `.env.*`), configure `firebase.json` / `firestore.indexes.json` / CORS allowlist, and run `npx cap sync android` before Android builds.

---

## 16. Portfolio Readiness Assessment

| Dimension | Rating | Summary |
| :--- | :--- | :--- |
| **Feature Breadth & Visual Polish** | **Strong (7.5 / 10)** | Rich e-commerce scope (storefront, variants, coupons, pincode checks, user panel, 17-page SaaS admin, A4/thermal GST invoices, Razorpay/UPI QR architecture, Capacitor wrapper). |
| **Code & Type Hygiene** | **Moderate (5.5 / 10)** | `oxlint` passes with 0 errors, but `tsc --noEmit` currently fails (1 error in `CorporateBulkModal.tsx`), 81 lint warnings exist, and legacy Supabase/unused code remains. |
| **Functional Reliability** | **Needs Work (4.5 / 10)** | Several real bugs break key flows: A4 invoice prints blank, newly created Firebase products 404 without slugs, review links 404, stock never decrements, shipping thresholds contradict, and filtered Firestore reads conflict with `firestore.rules`. |
| **Production Security** | **Not Ready (3.0 / 10)** | Critical server/rules gaps (`redeemedPoints` bypass, unknown-product price fallback, incomplete Razorpay capture/order validation, unauthenticated simulator, client-writable `loyalty_points`, unauthenticated Express endpoints). |
| **Automated Testing** | **Minimal (2.0 / 10)** | No unit/integration/E2E test runner in `package.json`; `scripts/testPaymentIntegration.js` bypasses HTTP routes and mutates live Firestore. |

### Overall Verdict: **Good Portfolio Prototype / Not Yet Production-Ready**
As a **UI/architecture portfolio showcase**, VijayRath demonstrates strong full-stack breadth (custom storefront, dual A4/thermal invoicing, multi-provider payment design, and a comprehensive admin suite). However, **before deploying to real customers or presenting to senior technical interviewers as production-grade**, resolve the **P0 security and data-consistency items** (API auth + price/capture verification, atomic stock deduction, `firestore.rules` alignment, `CorporateBulkModal` TS fix, A4 print fix, and bundle/image optimization) and add a basic Vitest + Playwright test suite.
