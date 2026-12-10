import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('placeholder') &&
  !firebaseConfig.apiKey.includes('your-')
);

let firebaseAppInstance: FirebaseApp | null = null;
let firestoreInstance: Firestore | null = null;
let firebaseAuthInstance: Auth | null = null;

if (isFirebaseConfigured) {
  try {
    firebaseAppInstance = !getApps().length
      ? initializeApp(firebaseConfig)
      : getApp();
    firestoreInstance = getFirestore(firebaseAppInstance);
    firebaseAuthInstance = getAuth(firebaseAppInstance);
  } catch (err) {
    console.error('[Firebase Init] Failed to initialize Firebase SDK:', err);
  }
} else {
  console.warn(
    '[Firebase Init] VITE_FIREBASE_API_KEY or VITE_FIREBASE_PROJECT_ID is missing. Running without live Firebase Auth/Firestore.'
  );
}

export const firebaseApp = firebaseAppInstance;
export const firestore = firestoreInstance as Firestore;
export const firebaseAuth = firebaseAuthInstance as Auth;

export default firebaseApp;
