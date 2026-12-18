import { get, ref, set } from 'firebase/database';

import { RUTE_KUCING_UGM, RUTE_KUCING_UGM_ID } from '@/assets/data/ruteKucingUGM';
import { db, FIREBASE_PATHS } from '@/config/firebaseConfig';

let seedPromise: Promise<void> | null = null;

/**
 * Memastikan rute resmi "Rute Kucing UGM" tersedia di Firebase Realtime Database
 * pada path routes/rute_kucing_ugm_official saat aplikasi dibuka.
 */
export function ensureOfficialCatRouteSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const officialRouteRef = ref(db, `${FIREBASE_PATHS.routes}/${RUTE_KUCING_UGM_ID}`);
      const snapshot = await get(officialRouteRef);

      if (!snapshot.exists()) {
        await set(officialRouteRef, {
          name: RUTE_KUCING_UGM.name,
          description: RUTE_KUCING_UGM.description,
          type: RUTE_KUCING_UGM.type,
          distance: RUTE_KUCING_UGM.distance,
          coordinates: RUTE_KUCING_UGM.coordinates,
          createdAt: new Date().toISOString(),
        });
      }
    } catch {
      seedPromise = null;
    }
  })();

  return seedPromise;
}
