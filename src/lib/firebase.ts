import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'vijayrath-8b406.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'vijayrath-8b406',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'vijayrath-8b406.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '129446539411',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:129446539411:web:779924d58751ba29021d66'
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('placeholder')
);

// Initialize Firebase App singleton
export const firebaseApp = !getApps().length
  ? initializeApp(firebaseConfig)
  : getApp();

// Initialize Firestore Database & Auth
export const firestore = getFirestore(firebaseApp);
export const firebaseAuth = getAuth(firebaseApp);

export default firebaseApp;
