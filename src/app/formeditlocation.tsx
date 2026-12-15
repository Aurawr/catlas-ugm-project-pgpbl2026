import { useLocalSearchParams, useRouter } from 'expo-router';
import { get, ref, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

import { LocationForm, type LocationFormValues } from '@/components/location-form';
import { db, FIREBASE_PATHS } from '@/config/firebaseConfig';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

function toParamString(value: string | string[] | undefined, fallback = ''): string {
  if (Array.isArray(value)) {
    return value[0] !== undefined ? String(value[0]) : fallback;
  }
  return value !== undefined ? String(value) : fallback;
}

export default function FormEditLocationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    description?: string;
    coordinates?: string;
    accuration?: string;
    bufferRadius?: string;
    photo?: string;
  }>();

  const pointId = toParamString(params.id);
  const paramPhoto = toParamString(params.photo);
  const [loadedPhoto, setLoadedPhoto] = useState(paramPhoto);
  const [isLoadingPhoto, setIsLoadingPhoto] = useState(Boolean(pointId) && !paramPhoto);

  useEffect(() => {
    if (!pointId || paramPhoto) {
      setIsLoadingPhoto(false);
      return;
    }

    let isActive = true;
    setIsLoadingPhoto(true);

    get(ref(db, `${FIREBASE_PATHS.points}/${pointId}/photo`))
      .then((snapshot) => {
        if (isActive && snapshot.exists()) {
          setLoadedPhoto(String(snapshot.val() ?? ''));
        }
      })
      .catch(() => {
        // Biarkan form tetap dapat diedit walaupun foto gagal dimuat
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingPhoto(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [pointId, paramPhoto]);

  const initialValues: LocationFormValues = {
    name: toParamString(params.name),
    description: toParamString(params.description),
    coordinates: toParamString(params.coordinates),
    accuration: toParamString(params.accuration),
    bufferRadius: toParamString(params.bufferRadius, '30') || '30',
    photo: loadedPhoto,
  };

  const handleUpdatePoint = async (values: LocationFormValues) => {
    if (!pointId) {
      const msg = 'ID titik lokasi tidak ditemukan.';
      if (Platform.OS === 'web') {
        window.alert(msg);
      } else {
        Alert.alert('Data Tidak Valid', msg);
      }
      return;
    }

    try {
      const pointRef = ref(db, `${FIREBASE_PATHS.points}/${pointId}`);
      await update(pointRef, {
        name: values.name,
        description: values.description,
        coordinates: values.coordinates,
        accuration: values.accuration,
        bufferRadius: values.bufferRadius || '30',
        photo: values.photo,
        updatedAt: new Date().toISOString(),
      });

      if (Platform.OS === 'web') {
        window.alert('Titik lokasi kucing berhasil diperbarui.');
        router.back();
      } else {
        Alert.alert('Berhasil', 'Data titik lokasi kucing berhasil diperbarui.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memperbarui Firebase.';
      if (Platform.OS === 'web') {
        window.alert(`Gagal Memperbarui: ${message}`);
      } else {
        Alert.alert('Gagal Memperbarui', message);
      }
    }
  };

  if (!pointId) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorTitle, { color: theme.text }]}>Data Tidak Ditemukan</Text>
        <Text style={[styles.errorText, { color: theme.textSecondary }]}>
          Parameter ID titik kucing tidak valid. Kembali ke daftar lokasi dan coba lagi.
        </Text>
      </View>
    );
  }

  return (
    <LocationForm
      key={pointId}
      mode="edit"
      initialValues={initialValues}
      isLoadingPhoto={isLoadingPhoto}
      submitLabel="Simpan Perubahan"
      onSubmit={handleUpdatePoint}
    />
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.two,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
