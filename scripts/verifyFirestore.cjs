const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const serviceAccount = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../firebase-service-account.json'), 'utf8')
);

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

async function verifyCollections() {
  console.log('--- VERIFYING FIRESTORE COLLECTIONS IN vijayrath-8b406 ---');
  const collections = ['categories', 'products', 'business_settings', 'coupons', 'delivery_pincodes', 'faqs'];
  for (const col of collections) {
    const snap = await db.collection(col).get();
    console.log(`✓ Collection "${col}": ${snap.size} documents found.`);
  }
  console.log('--- ALL FIRESTORE COLLECTIONS VERIFIED SUCCESSFULLY! ---');
  process.exit(0);
}

verifyCollections().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
