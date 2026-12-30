import { FirebaseApp, FirebaseOptions, getApp, getApps, initializeApp } from 'firebase/app';
import { Analytics, getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { Auth, connectAuthEmulator, getAuth } from 'firebase/auth';
import { Firestore, connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { FirebaseStorage, connectStorageEmulator, getStorage } from 'firebase/storage';

export const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || undefined,
};

const REQUIRED_CONFIG_VALUES = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.storageBucket,
  firebaseConfig.messagingSenderId,
  firebaseConfig.appId,
];

/**
 * True only when all required VITE_FIREBASE_* environment variables are present.
 * While false, the app continues running on its localStorage fallback without throwing.
 */
export const isFirebaseConfigured = REQUIRED_CONFIG_VALUES.every(
  (value) => typeof value === 'string' && value.trim().length > 0
);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;
let analyticsInstance: Analytics | null = null;
let analyticsPromise: Promise<Analytics | null> = Promise.resolve(null);
let emulatorsConnected = false;

if (isFirebaseConfigured) {
  appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
  storageInstance = getStorage(appInstance);

  const useEmulators = import.meta.env.VITE_FIREBASE_USE_EMULATORS === 'true';

  if (useEmulators && !emulatorsConnected) {
    connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(dbInstance, '127.0.0.1', 8080);
    connectStorageEmulator(storageInstance, '127.0.0.1', 9199);
    emulatorsConnected = true;
  }

  if (typeof window !== 'undefined' && !useEmulators && firebaseConfig.measurementId) {
    analyticsPromise = isAnalyticsSupported()
      .then((supported) => {
        if (supported && appInstance) {
          analyticsInstance = getAnalytics(appInstance);
          return analyticsInstance;
        }
        return null;
      })
      .catch(() => null);
  }
}

export const app = appInstance;
export const auth = authInstance;
export const db = dbInstance;
export const storage = storageInstance;
export const getAnalyticsInstance = (): Analytics | null => analyticsInstance;
export { analyticsPromise };

export function requireFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
} {
  if (!app || !auth || !db || !storage) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env.local and fill in your VITE_FIREBASE_* keys.'
    );
  }
  return { app, auth, db, storage };
}
