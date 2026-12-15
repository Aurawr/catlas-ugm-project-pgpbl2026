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
 * Mengambil ringkasan real-time jumlah titik kucing (points/) dan rute jogging (routes/)
 * dari Firebase Realtime Database.
 */
export function useCatlasSummary(): CatlasSummaryState {
  const [catCount, setCatCount] = useState(0);
  const [routeCount, setRouteCount] = useState(0);
  const [pointsLoaded, setPointsLoaded] = useState(!isFirebaseConfigured);
  const [routesLoaded, setRoutesLoaded] = useState(!isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }

    const pointsRef = ref(db, FIREBASE_PATHS.points);
    const routesRef = ref(db, FIREBASE_PATHS.routes);

    const unsubscribePoints = onValue(
      pointsRef,
      (snapshot) => {
        setCatCount(snapshot.exists() ? snapshot.size : 0);
        setPointsLoaded(true);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setPointsLoaded(true);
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
      unsubscribePoints();
      unsubscribeRoutes();
    };
  }, []);

  return {
    catCount,
    routeCount,
    loading: !pointsLoaded || !routesLoaded,
    error,
    isConfigured: isFirebaseConfigured,
  };
}
