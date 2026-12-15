import { onValue, ref } from 'firebase/database';
import { useEffect, useState } from 'react';

import { db, FIREBASE_PATHS, isFirebaseConfigured } from '@/config/firebaseConfig';

export type CatlasSummaryState = {
  catCount: number;
  routeCount: number;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
};

/**
 * Mengambil ringkasan real-time jumlah titik kucing dan rute jogging
 * dari Firebase Realtime Database.
 */
export function useCatlasSummary(): CatlasSummaryState {
  const [catCount, setCatCount] = useState(0);
  const [routeCount, setRouteCount] = useState(0);
  const [catsLoaded, setCatsLoaded] = useState(!isFirebaseConfigured);
  const [routesLoaded, setRoutesLoaded] = useState(!isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }

    const catsRef = ref(db, FIREBASE_PATHS.cats);
    const routesRef = ref(db, FIREBASE_PATHS.joggingRoutes);

    const unsubscribeCats = onValue(
      catsRef,
      (snapshot) => {
        setCatCount(snapshot.exists() ? snapshot.size : 0);
        setCatsLoaded(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setCatsLoaded(true);
      }
    );

    const unsubscribeRoutes = onValue(
      routesRef,
      (snapshot) => {
        setRouteCount(snapshot.exists() ? snapshot.size : 0);
        setRoutesLoaded(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setRoutesLoaded(true);
      }
    );

    return () => {
      unsubscribeCats();
      unsubscribeRoutes();
    };
  }, []);

  return {
    catCount,
    routeCount,
    loading: !catsLoaded || !routesLoaded,
    error,
    isConfigured: isFirebaseConfigured,
  };
}
