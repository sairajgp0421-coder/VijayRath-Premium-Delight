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

const auth = admin.auth();
const db = admin.firestore();

async function createAdminUser() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error('Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables.');
    process.exit(1);
  }

  console.log('Ensuring Admin user exists in Firebase Auth...');
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(adminEmail);
    console.log('Admin user already exists in Firebase Auth (UID:', userRecord.uid, ')');
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      userRecord = await auth.createUser({
        email: adminEmail,
        password: adminPassword,
        displayName: 'Vijayrath Store Admin',
        emailVerified: true
      });
      console.log('✓ Created new Admin user in Firebase Auth (UID:', userRecord.uid, ')');
    } else {
      throw err;
    }
  }

  // Set custom user claims for ADMIN role
  await auth.setCustomUserClaims(userRecord.uid, { role: 'ADMIN' });
  console.log('✓ Set custom user claim role=ADMIN');

  // Ensure Admin profile in Firestore
  await db.collection('profiles').doc(userRecord.uid).set({
    id: userRecord.uid,
    email: adminEmail,
    full_name: 'Vijayrath Store Admin',
    phone: '+91 98765 43210',
    role: 'ADMIN',
    loyalty_points: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }, { merge: true });

  console.log('✓ Updated Admin profile in Firestore profiles collection!');
  process.exit(0);
}

createAdminUser().catch(e => {
  console.error('Error creating admin:', e);
  process.exit(1);
});
