import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

/**
 * Konfigurasi Firebase terpusat untuk aplikasi Catlas (UGM Cat & Jogging Atlas)
 * menggunakan project pgpbl2026-e60b1.
 */
export const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? 'AIzaSyDummyKeyForCatlasUGM2026',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'pgpbl2026-e60b1.firebaseapp.com',
  databaseURL:
    process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL ??
    'https://pgpbl2026-e60b1-default-rtdb.firebaseio.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? 'pgpbl2026-e60b1',
  storageBucket:
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'pgpbl2026-e60b1.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '000000000000',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '1:000000000000:web:000000000000',
};

/**
 * Menandakan apakah URL Realtime Database sudah tersedia.
 */
export const isFirebaseConfigured = Boolean(firebaseConfig.databaseURL);

/**
 * Path node utama pada Firebase Realtime Database untuk Catlas.
 */
export const FIREBASE_PATHS = {
  points: 'points',
  routes: 'routes',
} as const;

/**
 * Mencegah error Firebase "duplicate-app" saat Fast Refresh / reload
 * dengan memastikan initializeApp hanya dipanggil jika belum ada instance aktif.
 */
export const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db: Database = getDatabase(app);
