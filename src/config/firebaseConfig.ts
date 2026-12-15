import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';

const PLACEHOLDER_API_KEY = 'YOUR_FIREBASE_API_KEY';
const PLACEHOLDER_DATABASE_URL = 'https://catlas-ugm-placeholder-default-rtdb.firebaseio.com';

/**
 * Konfigurasi Firebase terpusat untuk aplikasi Catlas (UGM Cat & Jogging Atlas).
 * Isi melalui environment variables (EXPO_PUBLIC_FIREBASE_*) atau ganti nilai fallback di bawah.
 */
export const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? PLACEHOLDER_API_KEY,
  authDomain:
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'catlas-ugm-placeholder.firebaseapp.com',
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL ?? PLACEHOLDER_DATABASE_URL,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? 'catlas-ugm-placeholder',
  storageBucket:
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'catlas-ugm-placeholder.firebasestorage.app',
  messagingSenderId:
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '000000000000',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '1:000000000000:web:000000000000',
};

/**
 * Menandakan apakah kredensial Firebase project asli sudah diisi.
 */
export const isFirebaseConfigured =
  firebaseConfig.apiKey !== PLACEHOLDER_API_KEY &&
  firebaseConfig.databaseURL !== PLACEHOLDER_DATABASE_URL;

/**
 * Path node utama pada Firebase Realtime Database untuk Catlas.
 */
export const FIREBASE_PATHS = {
  cats: 'cats',
  joggingRoutes: 'jogging_routes',
} as const;

/**
 * Mencegah error Firebase "duplicate-app" saat Fast Refresh / reload
 * dengan memastikan initializeApp hanya dipanggil jika belum ada instance aktif.
 */
export const app: FirebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db: Database = getDatabase(app);
