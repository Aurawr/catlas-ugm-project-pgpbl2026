import { File, Paths } from 'expo-file-system';
import { get, ref, set } from 'firebase/database';
import { Platform } from 'react-native';

import { DUMMY_CATS_UGM } from '@/assets/data/dummyCatsUGM';
import { db, FIREBASE_PATHS } from '@/config/firebaseConfig';

const DUMMY_SEED_FLAG_KEY = 'catlas_dummy_cats_seeded_v1';

let dummySeedPromise: Promise<void> | null = null;

function hasSeededDummyCatsLocally(): boolean {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' && window.localStorage.getItem(DUMMY_SEED_FLAG_KEY) === '1';
    }
    const flagFile = new File(Paths.document, `${DUMMY_SEED_FLAG_KEY}.flag`);
    return flagFile.exists;
  } catch {
    return false;
  }
}

function markDummyCatsSeededLocally(): void {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(DUMMY_SEED_FLAG_KEY, '1');
      }
      return;
    }
    const flagFile = new File(Paths.document, `${DUMMY_SEED_FLAG_KEY}.flag`);
    if (!flagFile.exists) {
      flagFile.create();
    }
    flagFile.write('1');
  } catch {
    // Tetap gunakan penjaga in-memory apabila penyimpanan lokal tidak tersedia
  }
}

/**
 * Mengisi 10 titik dummy kucing UGM ke node points/ sekali saja.
 * Memeriksa flag lokal serta get() per ID agar tidak menduplikasi atau
 * membuat ulang titik dummy yang sudah dihapus pengguna.
 */
export function ensureDummyCatsSeeded(): Promise<void> {
  if (dummySeedPromise) {
    return dummySeedPromise;
  }

  dummySeedPromise = (async () => {
    if (hasSeededDummyCatsLocally()) {
      return;
    }

    try {
      await Promise.all(
        DUMMY_CATS_UGM.map(async (cat) => {
          const catRef = ref(db, `${FIREBASE_PATHS.points}/${cat.id}`);
          const snapshot = await get(catRef);
          if (!snapshot.exists()) {
            await set(catRef, {
              name: cat.name,
              coordinates: cat.coordinates,
              description: cat.description,
              accuration: cat.accuration,
              bufferRadius: cat.bufferRadius,
              photo: '',
              createdAt: new Date().toISOString(),
            });
          }
        })
      );

      markDummyCatsSeededLocally();
    } catch {
      dummySeedPromise = null;
    }
  })();

  return dummySeedPromise;
}
