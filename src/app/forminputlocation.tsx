import { useLocalSearchParams, useRouter } from 'expo-router';
import { push, ref } from 'firebase/database';
import { Alert, Platform } from 'react-native';

import { LocationForm, type LocationFormValues } from '@/components/location-form';
import { db, FIREBASE_PATHS } from '@/config/firebaseConfig';

export default function FormInputLocationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Ambil koordinat yang dikirim dari klik peta (jika ada)
  const initialCoords = params.coordinates
    ? String(Array.isArray(params.coordinates) ? params.coordinates[0] : params.coordinates)
    : '';

  const handleCreatePoint = async (values: LocationFormValues) => {
    try {
      const pointsRef = ref(db, FIREBASE_PATHS.points);
      await push(pointsRef, {
        name: values.name,
        description: values.description,
        coordinates: values.coordinates,
        accuration: values.accuration,
        bufferRadius: values.bufferRadius || '30',
        photo: values.photo,
        createdAt: new Date().toISOString(),
      });

      if (Platform.OS === 'web') {
        window.alert('Titik lokasi kucing berhasil disimpan.');
        router.back();
      } else {
        Alert.alert('Berhasil', 'Titik lokasi kucing berhasil ditambahkan ke Catlas.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan ke Firebase.';
      if (Platform.OS === 'web') {
        window.alert(`Gagal Menyimpan: ${message}`);
      } else {
        Alert.alert('Gagal Menyimpan', message);
      }
    }
  };

  return (
    <LocationForm
      mode="create"
      initialValues={{
        name: '',
        description: '',
        coordinates: initialCoords,
        accuration: '',
        bufferRadius: '30',
        photo: '',
      }}
      submitLabel="Simpan Titik Kucing"
      onSubmit={handleCreatePoint}
    />
  );
}