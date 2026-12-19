import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  Auth,
  User,
  NextOrObserver,
} from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

const firestoreDatabaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)';

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    authInstance = getAuth(app);
    dbInstance = getFirestore(app, firestoreDatabaseId);
  } catch (err) {
    console.warn('[Firebase] Initialization skipped due to invalid config:', err);
  }
} else {
  console.info('[Firebase] Running in offline/local mode (VITE_FIREBASE_API_KEY not configured).');
}

export const auth = (authInstance || { currentUser: null }) as Auth;
export const googleProvider = new GoogleAuthProvider();
export const db = dbInstance as Firestore;

export const onAuthStateChanged = (
  _authArg: Auth | null,
  nextOrObserver: NextOrObserver<User>
) => {
  if (!authInstance) {
    if (typeof nextOrObserver === 'function') {
      nextOrObserver(null);
    } else if (nextOrObserver && typeof nextOrObserver.next === 'function') {
      nextOrObserver.next(null);
    }
    return () => {};
  }
  return firebaseOnAuthStateChanged(authInstance, nextOrObserver);
};

export const signInWithGoogle = async () => {
  if (!authInstance) {
    console.warn('[Firebase] Sign-in unavailable: VITE_FIREBASE_* environment variables are not configured.');
    return null;
  }
  try {
    const result = await signInWithPopup(authInstance, googleProvider);
    return result.user;
  } catch (error: any) {
    if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') {
      console.info('Google sign-in popup was closed by the user.');
      return null;
    }
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

export const signOutUser = async () => {
  if (!authInstance) return;
  try {
    await firebaseSignOut(authInstance);
  } catch (error: any) {
    console.error('Error signing out:', error);
    throw error;
  }
};

export type { User };
