const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Path to Service Account JSON
const serviceAccountPath = path.resolve(__dirname, '../firebase-service-account.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('Service account file not found at:', serviceAccountPath);
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

console.log('--------------------------------------------------');
console.log('VIJAYRATH E-COMMERCE: FIREBASE DATABASE SETUP');
console.log('--------------------------------------------------');
console.log('Project ID:', serviceAccount.project_id);
console.log('Client Email:', serviceAccount.client_email);

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: serviceAccount.project_id,
  storageBucket: `${serviceAccount.project_id}.appspot.com`
});

const db = admin.firestore();

async function getOrRegisterWebApp() {
  try {
    const projectManagement = admin.projectManagement();
    console.log('\n[1/3] Fetching Firebase Web Apps for project...');
    const webApps = await projectManagement.listWebApps();
    
    let targetApp = null;
    if (webApps && webApps.length > 0) {
      targetApp = webApps[0];
      console.log(`Found existing Web App: "${targetApp.displayName || 'Default'}" (AppId: ${targetApp.appId})`);
    } else {
      console.log('No Web App found. Creating "VijayRath Web Store"...');
      targetApp = await projectManagement.createWebApp('VijayRath Web Store');
      console.log(`Created Web App: "${targetApp.displayName}" (AppId: ${targetApp.appId})`);
    }

    const config = await targetApp.getConfig();
    console.log('\nFirebase Web App Configuration:');
    console.log(JSON.stringify(config, null, 2));

    // Update .env file
    const envPath = path.resolve(__dirname, '../.env');
    let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

    const firebaseVars = [
      `VITE_FIREBASE_API_KEY=${config.apiKey || ''}`,
      `VITE_FIREBASE_AUTH_DOMAIN=${config.authDomain || `${serviceAccount.project_id}.firebaseapp.com`}`,
      `VITE_FIREBASE_PROJECT_ID=${config.projectId || serviceAccount.project_id}`,
      `VITE_FIREBASE_STORAGE_BUCKET=${config.storageBucket || `${serviceAccount.project_id}.appspot.com`}`,
      `VITE_FIREBASE_MESSAGING_SENDER_ID=${config.messagingSenderId || serviceAccount.client_id || ''}`,
      `VITE_FIREBASE_APP_ID=${config.appId || ''}`
    ];

    // Remove old firebase vars if present
    const cleanedLines = envContent
      .split('\n')
      .filter(line => !line.startsWith('VITE_FIREBASE_'));

    cleanedLines.push('\n# FIREBASE WEB CLIENT CONFIGURATION');
    cleanedLines.push(...firebaseVars);

    fs.writeFileSync(envPath, cleanedLines.join('\n').trim() + '\n', 'utf8');
    console.log('✓ Successfully wrote Firebase config to .env');

    return config;
  } catch (err) {
    console.warn('Could not automatically list/create Web App via Management API:', err.message);
    console.log('Proceeding with Firestore database seeding...');
    return null;
  }
}

async function seedFirestore() {
  console.log('\n[2/3] Seeding initial collections into Firestore Database...');

  // 1. Business Settings
  const settingsRef = db.collection('business_settings').doc('store_config');
  await settingsRef.set({
    shop_name: 'VIJAYRATH PREMIUM DELITE',
    shop_tagline: 'Authentic Indian Namkeen & Bakery Since 1996',
    logo_url: '/logo-transparent.png',
    phone: '+91 98765 43210',
    email: 'care@vijayrathfood.com',
    address: '102, Namkeen Bazaar, Near Rajwada, Indore, Madhya Pradesh - 452001',
    business_hours: 'Mon - Sat: 9:00 AM - 9:00 PM',
    customer_care_phone: '+91 98765 43210',
    customer_care_email: 'support@vijayrathfood.com',
    support_info: 'Contact our dedicated support desk for order updates or corporate inquiries.',
    whatsapp_number: '+919876543210',
    meta_title: 'Vijayrath Premium Delite - Authentic Indian Sweets, Namkeen & Bakery',
    meta_description: 'Order authentic Ratlami Sev, Bikaneri Bhujia, and handcrafted bakery delights online.',
    updated_at: new Date().toISOString()
  }, { merge: true });
  console.log('✓ Collection: business_settings seeded');

  // 2. Categories
  const categories = [
    {
      id: 'cat-sev-gathiya',
      name: 'Sev & Gathiya',
      slug: 'sev-gathiya',
      description: 'Crispy, spicy, and authentic Indian Sev made with pure gram flour and aromatic heirloom spices.',
      image_url: '/images/products/ratlami_sev.jpg',
      type: 'Namkeen',
      is_active: true,
      display_order: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat-bhujia-farsan',
      name: 'Bhujia & Farsan',
      slug: 'bhujia-farsan',
      description: 'Traditional crunchy Bhujia and fresh savory farsan mixtures crafted for the royal palate.',
      image_url: '/images/products/bikaneri_bhujia.jpg',
      type: 'Namkeen',
      is_active: true,
      display_order: 2,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat-royal-mixtures',
      name: 'Royal Mixtures',
      slug: 'royal-mixtures',
      description: 'Premium mixed namkeen featuring roasted cashews, raisins, green peas, and savory crunchy bites.',
      image_url: '/images/products/navratan_mixture.jpg',
      type: 'Namkeen',
      is_active: true,
      display_order: 3,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat-cookies-biscuits',
      name: 'Cookies & Biscuits',
      slug: 'cookies-biscuits',
      description: 'Freshly baked pure butter cookies, roasted dry fruit biscuits, and traditional melt-in-mouth nankhatai.',
      image_url: '/images/products/butter_cookies.jpg',
      type: 'Bakery',
      is_active: true,
      display_order: 4,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat-cakes-pastries',
      name: 'Cakes & Pastries',
      slug: 'cakes-pastries',
      description: 'Rich, soft tea cakes and artisanal plum cakes packed with candied fruit, raisins, and almonds.',
      image_url: '/images/products/dry_fruit_cake.jpg',
      type: 'Bakery',
      is_active: true,
      display_order: 5,
      created_at: new Date().toISOString()
    },
    {
      id: 'cat-bakery-snacks',
      name: 'Puff & Khari',
      slug: 'puff-khari',
      description: 'Flaky, buttery layer khari, crispy multigrain toasts, and classic teatime savory bites.',
      image_url: '/images/products/maska_khari.jpg',
      type: 'Bakery',
      is_active: true,
      display_order: 6,
      created_at: new Date().toISOString()
    }
  ];

  for (const cat of categories) {
    await db.collection('categories').doc(cat.id).set(cat, { merge: true });
  }
  console.log(`✓ Collection: categories seeded (${categories.length} categories)`);

  // 3. Products
  const products = [
    {
      id: 'prod-ratlami-sev',
      category_id: 'cat-sev-gathiya',
      category_name: 'Sev & Gathiya',
      name: 'Signature Ratlami Sev',
      slug: 'signature-ratlami-sev',
      sku: 'VR-SEV-001',
      description: 'Heirloom family recipe originating from Malwa. Enhanced with crushed black peppercorns, clove, hing, and carom seeds.',
      ingredients: 'Gram Flour (Besan), Groundnut Oil, Clove, Black Pepper, Asafoetida, Rock Salt, Spices',
      packaging_info: 'Nitrogen-flushed multi-layer freshness pouch',
      price: 140,
      discount_price: 125,
      stock_quantity: 150,
      is_available: true,
      is_featured: true,
      is_popular: true,
      is_new: false,
      image_url: '/images/products/ratlami_sev.jpg',
      secondary_images: [],
      variants: [
        { id: 'v-rat-250g', product_id: 'prod-ratlami-sev', weight_label: '250g', price: 140, discount_price: 125, stock: 80, sku: 'VR-SEV-001-250', is_available: true },
        { id: 'v-rat-500g', product_id: 'prod-ratlami-sev', weight_label: '500g', price: 270, discount_price: 240, stock: 50, sku: 'VR-SEV-001-500', is_available: true },
        { id: 'v-rat-1kg', product_id: 'prod-ratlami-sev', weight_label: '1kg', price: 520, discount_price: 460, stock: 20, sku: 'VR-SEV-001-1KG', is_available: true }
      ],
      created_at: new Date().toISOString()
    },
    {
      id: 'prod-bikaneri-bhujia',
      category_id: 'cat-bhujia-farsan',
      category_name: 'Bhujia & Farsan',
      name: 'Royal Bikaneri Bhujia',
      slug: 'royal-bikaneri-bhujia',
      sku: 'VR-BHU-002',
      description: 'Traditional moth flour bhujia with fine texture and subtle spice blend.',
      ingredients: 'Moth Dal Flour, Besan, Peanut Oil, Bishop Seeds, Black Salt, Cardamom',
      packaging_info: 'Zipper pouch for long-lasting crispness',
      price: 150,
      discount_price: 135,
      stock_quantity: 180,
      is_available: true,
      is_featured: true,
      is_popular: true,
      is_new: false,
      image_url: '/images/products/bikaneri_bhujia.jpg',
      secondary_images: [],
      variants: [
        { id: 'v-bhu-250g', product_id: 'prod-bikaneri-bhujia', weight_label: '250g', price: 150, discount_price: 135, stock: 100, sku: 'VR-BHU-002-250', is_available: true },
        { id: 'v-bhu-500g', product_id: 'prod-bikaneri-bhujia', weight_label: '500g', price: 290, discount_price: 260, stock: 60, sku: 'VR-BHU-002-500', is_available: true }
      ],
      created_at: new Date().toISOString()
    },
    {
      id: 'prod-butter-cookies',
      category_id: 'cat-cookies-biscuits',
      category_name: 'Cookies & Biscuits',
      name: 'Artisanal Butter Badam Cookies',
      slug: 'artisanal-butter-badam-cookies',
      sku: 'VR-BAK-003',
      description: 'Slow-baked buttery delights infused with roasted Mamra almonds and cardamom.',
      ingredients: 'Wheat Flour, Pure Butter, Crushed Almonds, Sugar, Milk Solids, Cardamom',
      packaging_info: 'Rigid air-tight gift tin',
      price: 240,
      discount_price: 215,
      stock_quantity: 95,
      is_available: true,
      is_featured: true,
      is_popular: true,
      is_new: true,
      image_url: '/images/products/butter_cookies.jpg',
      secondary_images: [],
      variants: [
        { id: 'v-cook-300g', product_id: 'prod-butter-cookies', weight_label: '300g Tin', price: 240, discount_price: 215, stock: 55, sku: 'VR-BAK-003-300', is_available: true },
        { id: 'v-cook-600g', product_id: 'prod-butter-cookies', weight_label: '600g Tin', price: 460, discount_price: 410, stock: 40, sku: 'VR-BAK-003-600', is_available: true }
      ],
      created_at: new Date().toISOString()
    },
    {
      id: 'prod-maska-khari',
      category_id: 'cat-bakery-snacks',
      category_name: 'Puff & Khari',
      name: 'Crisp Maska Khari Puff',
      slug: 'crisp-maska-khari-puff',
      sku: 'VR-BAK-004',
      description: 'Feather-light puff biscuits with multi-fold golden butter laminations.',
      ingredients: 'Refined Wheat Flour, Butter, Vegetable Fat, Sea Salt',
      packaging_info: 'Protective box container to prevent breakage',
      price: 110,
      discount_price: 95,
      stock_quantity: 120,
      is_available: true,
      is_featured: false,
      is_popular: true,
      is_new: false,
      image_url: '/images/products/maska_khari.jpg',
      secondary_images: [],
      variants: [
        { id: 'v-kha-200g', product_id: 'prod-maska-khari', weight_label: '200g', price: 110, discount_price: 95, stock: 70, sku: 'VR-BAK-004-200', is_available: true },
        { id: 'v-kha-400g', product_id: 'prod-maska-khari', weight_label: '400g', price: 210, discount_price: 180, stock: 50, sku: 'VR-BAK-004-400', is_available: true }
      ],
      created_at: new Date().toISOString()
    }
  ];

  for (const p of products) {
    await db.collection('products').doc(p.id).set(p, { merge: true });
  }
  console.log(`✓ Collection: products seeded (${products.length} products)`);

  // 4. Coupons
  const coupons = [
    {
      id: 'coup-welcome50',
      code: 'WELCOME50',
      type: 'FIXED',
      value: 50,
      min_order_value: 399,
      max_discount_amount: 50,
      usage_limit: 1000,
      used_count: 14,
      is_active: true,
      expiry_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'coup-festive10',
      code: 'FESTIVE10',
      type: 'PERCENTAGE',
      value: 10,
      min_order_value: 599,
      max_discount_amount: 150,
      usage_limit: 500,
      used_count: 32,
      is_active: true,
      expiry_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  for (const c of coupons) {
    await db.collection('coupons').doc(c.id).set(c, { merge: true });
  }
  console.log(`✓ Collection: coupons seeded (${coupons.length} coupons)`);

  // 5. Delivery Pincodes
  const pincodes = [
    { id: 'pin-452001', pincode: '452001', area_name: 'Rajwada, Central Indore', city: 'Indore', state: 'Madhya Pradesh', delivery_charge: 0, min_order_free_delivery: 299, estimated_days: 1, is_active: true },
    { id: 'pin-452010', pincode: '452010', area_name: 'Vijay Nagar, New Indore', city: 'Indore', state: 'Madhya Pradesh', delivery_charge: 30, min_order_free_delivery: 399, estimated_days: 1, is_active: true },
    { id: 'pin-462001', pincode: '462001', area_name: 'MP Nagar, Bhopal', city: 'Bhopal', state: 'Madhya Pradesh', delivery_charge: 40, min_order_free_delivery: 499, estimated_days: 2, is_active: true },
    { id: 'pin-380001', pincode: '380001', area_name: 'Lal Darwaja, Ahmedabad', city: 'Ahmedabad', state: 'Gujarat', delivery_charge: 50, min_order_free_delivery: 599, estimated_days: 2, is_active: true }
  ];

  for (const pin of pincodes) {
    await db.collection('delivery_pincodes').doc(pin.id).set(pin, { merge: true });
  }
  console.log(`✓ Collection: delivery_pincodes seeded (${pincodes.length} pincodes)`);

  // 6. FAQs
  const faqs = [
    { id: 'faq-1', category: 'Ordering & Quality', question: 'How fresh is VijayRath Namkeen upon delivery?', answer: 'All our namkeens and gathiyas are small-batch crafted daily and nitrogen-sealed immediately to retain maximum crispness and aroma for up to 90 days.', display_order: 1, is_active: true },
    { id: 'faq-2', category: 'Delivery', question: 'Do you deliver across India?', answer: 'Yes! We deliver across 19,000+ Indian pincodes via our express courier partners. Standard delivery takes 24–48 hours in MP and 2–4 days nationwide.', display_order: 2, is_active: true },
    { id: 'faq-3', category: 'Ingredients', question: 'Are any artificial preservatives or palm oils used?', answer: 'No. We exclusively use pure groundnut oil, virgin cold-pressed mustard oil, and 100% pure dairy butter. Absolutely zero artificial preservatives.', display_order: 3, is_active: true }
  ];

  for (const faq of faqs) {
    await db.collection('faqs').doc(faq.id).set(faq, { merge: true });
  }
  console.log(`✓ Collection: faqs seeded (${faqs.length} FAQs)`);

  console.log('\n[3/3] Firestore database setup and seeding completed successfully! ✨');
}

async function run() {
  try {
    await getOrRegisterWebApp();
    await seedFirestore();
    console.log('\n--------------------------------------------------');
    console.log('FIREBASE SETUP FINISHED WITHOUT ERRORS!');
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('Firebase setup failed:', err);
    process.exit(1);
  }
}

run();
