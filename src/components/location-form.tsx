import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type LocationFormValues = {
  name: string;
  description: string;
  coordinates: string;
  accuration: string;
  bufferRadius: string;
  photo: string;
};

type LocationFormProps = {
  mode: 'create' | 'edit';
  initialValues: LocationFormValues;
  isLoadingPhoto?: boolean;
  submitLabel: string;
  onSubmit: (values: LocationFormValues) => Promise<void>;
};

function showMessage(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function isValidCoordinates(raw: string): boolean {
  const parts = raw.split(',').map((part) => part.trim());
  if (parts.length !== 2 || parts[0] === '' || parts[1] === '') {
    return false;
  }
  const lat = Number(parts[0]);
  const lng = Number(parts[1]);
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function extractPhotoDataUri(result: ImagePicker.ImagePickerResult): string | null {
  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }
  const asset = result.assets[0];
  if (asset.base64) {
    return `data:image/jpeg;base64,${asset.base64}`;
  }
  if (asset.uri && asset.uri.startsWith('data:image/')) {
    return asset.uri;
  }
  return null;
}

/**
 * Form terpusat untuk menambah atau memperbarui titik lokasi & foto kucing di Firebase RTDB.
 */
export function LocationForm({
  mode,
  initialValues,
  isLoadingPhoto = false,
  submitLabel,
  onSubmit,
}: LocationFormProps) {
  const theme = useTheme();
  const [name, setName] = useState(initialValues.name);
  const [description, setDescription] = useState(initialValues.description);
  const [coordinates, setCoordinates] = useState(initialValues.coordinates);
  const [accuration, setAccuration] = useState(initialValues.accuration);
  const [bufferRadius, setBufferRadius] = useState(initialValues.bufferRadius || '30');
  const [photo, setPhoto] = useState(initialValues.photo ?? '');
  const [photoTouched, setPhotoTouched] = useState(false);

  const [isLocating, setIsLocating] = useState(false);
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!photoTouched) {
      setPhoto(initialValues.photo ?? '');
    }
  }, [initialValues.photo, photoTouched]);

  const handleGetCurrentLocation = async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showMessage(
          'Izin Lokasi Ditolak',
          'Aktifkan izin lokasi untuk mengambil koordinat GPS secara otomatis, atau masukkan koordinat secara manual.'
        );
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude, accuracy } = currentLocation.coords;
      setCoordinates(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      setAccuration(accuracy != null ? accuracy.toFixed(2) : '0');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengambil lokasi GPS.';
      showMessage('Gagal Mengambil Lokasi', message);
    } finally {
      setIsLocating(false);
    }
  };

  const handlePickFromCamera = async () => {
    setIsPickingPhoto(true);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        showMessage(
          'Izin Kamera Ditolak',
          'Aktifkan izin kamera pada pengaturan perangkat untuk memotret kucing secara langsung.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.3,
        base64: true,
      });

      const dataUri = extractPhotoDataUri(result);
      if (dataUri) {
        setPhotoTouched(true);
        setPhoto(dataUri);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengambil foto dari kamera.';
      showMessage('Gagal Mengambil Foto', message);
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const handlePickFromGallery = async () => {
    setIsPickingPhoto(true);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        showMessage(
          'Izin Galeri Ditolak',
          'Aktifkan izin akses galeri untuk memilih foto kucing dari perangkat Anda.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.3,
        base64: true,
      });

      const dataUri = extractPhotoDataUri(result);
      if (dataUri) {
        setPhotoTouched(true);
        setPhoto(dataUri);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal memilih foto dari galeri.';
      showMessage('Gagal Memilih Foto', message);
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoTouched(true);
    setPhoto('');
  };

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedCoordinates = coordinates.trim();
    const trimmedAccuration = accuration.trim() || '0';
    const trimmedBufferRadius = bufferRadius.trim() || '30';

    if (!trimmedName) {
      showMessage('Data Belum Lengkap', 'Masukkan nama atau ciri kucing terlebih dahulu.');
      return;
    }

    if (!trimmedDescription) {
      showMessage('Data Belum Lengkap', 'Masukkan lokasi spesifik dan keterangan kucing.');
      return;
    }

    if (!isValidCoordinates(trimmedCoordinates)) {
      showMessage(
        'Format Koordinat Tidak Valid',
        'Masukkan koordinat dengan format "latitude, longitude", misalnya -7.771385, 110.377499.'
      );
      return;
    }

    const parsedAccuration = Number(trimmedAccuration.replace(/\s*m$/i, ''));
    if (!Number.isFinite(parsedAccuration) || parsedAccuration < 0) {
      showMessage('Akurasi Tidak Valid', 'Nilai akurasi harus berupa angka 0 atau lebih.');
      return;
    }

    const parsedBuffer = Number(trimmedBufferRadius);
    if (!Number.isFinite(parsedBuffer) || parsedBuffer <= 0) {
      showMessage(
        'Radius Area Jelajah Tidak Valid',
        'Masukkan radius area jelajah kucing dalam meter (lebih dari 0).'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        description: trimmedDescription,
        coordinates: trimmedCoordinates,
        accuration: trimmedAccuration,
        bufferRadius: trimmedBufferRadius,
        photo,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.innerContainer}>
          <View
            style={[
              styles.headerCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}>
            <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
              <SymbolView
                name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                size={14}
                tintColor={theme.primary}
              />
              <Text style={[styles.badgeText, { color: theme.primary }]}>
                {mode === 'create' ? 'TITIK BARU' : 'PERBARUI TITIK'}
              </Text>
            </View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {mode === 'create' ? 'Catat Lokasi Kucing UGM' : 'Edit Lokasi Kucing UGM'}
            </Text>
          </View>

          <View
            style={[
              styles.formCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}>
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Nama / Ciri Kucing *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Contoh: Kucing Oren Gendut / Mochi"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>
                Lokasi Spesifik &amp; Keterangan *
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Contoh: Teras Perpustakaan Pusat UGM, jinak, sering tidur di bangku"
                placeholderTextColor={theme.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: theme.text }]}>Koordinat (Lat, Lng) *</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={handleGetCurrentLocation}
                  disabled={isLocating}
                  style={({ pressed }) => [
                    styles.gpsButton,
                    { backgroundColor: theme.secondary },
                    (pressed || isLocating) && styles.pressed,
                  ]}>
                  {isLocating ? (
                    <ActivityIndicator size="small" color={theme.secondaryOn} />
                  ) : (
                    <SymbolView
                      name={{ ios: 'location.fill', android: 'my_location', web: 'my_location' }}
                      size={14}
                      tintColor={theme.secondaryOn}
                    />
                  )}
                  <Text style={[styles.gpsButtonText, { color: theme.secondaryOn }]}>
                    {isLocating ? 'Mengambil...' : 'Get Current Location'}
                  </Text>
                </Pressable>
              </View>
              <TextInput
                value={coordinates}
                onChangeText={setCoordinates}
                placeholder="-7.771385, 110.377499"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.backgroundElement,
                    borderColor: theme.border,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            <View style={styles.rowFields}>
              <View style={[styles.fieldGroup, styles.flex]}>
                <Text style={[styles.label, { color: theme.text }]}>Akurasi GPS (m)</Text>
                <TextInput
                  value={accuration}
                  onChangeText={setAccuration}
                  placeholder="Contoh: 5.0"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="decimal-pad"
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                />
              </View>

              <View style={[styles.fieldGroup, styles.flex]}>
                <Text style={[styles.label, { color: theme.text }]}>Area Jelajah (m)</Text>
                <TextInput
                  value={bufferRadius}
                  onChangeText={setBufferRadius}
                  placeholder="30"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.border,
                      color: theme.text,
                    },
                  ]}
                />
              </View>
            </View>
            <Text style={[styles.helperText, { color: theme.textSecondary }]}>
              Default radius area jelajah kucing adalah 30 meter (bufferRadius).
            </Text>

            {/* Foto Kucing */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: theme.text }]}>Foto Kucing (Opsional)</Text>
              <View style={styles.photoButtonsRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={handlePickFromCamera}
                  disabled={isPickingPhoto}
                  style={({ pressed }) => [
                    styles.photoPickerButton,
                    {
                      backgroundColor: theme.primarySoft,
                      borderColor: theme.primary,
                    },
                    (pressed || isPickingPhoto) && styles.pressed,
                  ]}>
                  <SymbolView
                    name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }}
                    size={16}
                    tintColor={theme.primary}
                  />
                  <Text style={[styles.photoPickerText, { color: theme.primary }]}>
                    Ambil Foto Kamera
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={handlePickFromGallery}
                  disabled={isPickingPhoto}
                  style={({ pressed }) => [
                    styles.photoPickerButton,
                    {
                      backgroundColor: theme.secondarySoft,
                      borderColor: theme.secondary,
                    },
                    (pressed || isPickingPhoto) && styles.pressed,
                  ]}>
                  <SymbolView
                    name={{ ios: 'photo.fill', android: 'photo_library', web: 'photo_library' }}
                    size={16}
                    tintColor={theme.secondary}
                  />
                  <Text style={[styles.photoPickerText, { color: theme.secondary }]}>
                    Pilih dari Galeri
                  </Text>
                </Pressable>
              </View>

              {(isPickingPhoto || isLoadingPhoto) && (
                <View style={styles.photoStatusRow}>
                  <ActivityIndicator size="small" color={theme.primary} />
                  <Text style={[styles.helperText, { color: theme.textSecondary }]}>
                    {isLoadingPhoto ? 'Memuat foto lama...' : 'Memproses gambar...'}
                  </Text>
                </View>
              )}

              {!!photo && (
                <View
                  style={[
                    styles.previewWrapper,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <Image
                    source={{ uri: photo }}
                    style={styles.previewImage}
                    resizeMode="cover"
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleRemovePhoto}
                    style={({ pressed }) => [
                      styles.removePhotoButton,
                      {
                        backgroundColor: theme.card,
                        borderColor: theme.statusError,
                      },
                      pressed && styles.pressed,
                    ]}>
                    <SymbolView
                      name={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
                      size={15}
                      tintColor={theme.statusError}
                    />
                    <Text style={[styles.removePhotoText, { color: theme.statusError }]}>
                      Hapus Foto
                    </Text>
                  </Pressable>
                </View>
              )}

              <Text style={[styles.helperText, { color: theme.textSecondary }]}>
                Foto dikompresi ringan (JPEG 30%) agar cepat dimuat dari Firebase Realtime Database.
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleSubmit}
            disabled={isSubmitting || isPickingPhoto}
            style={({ pressed }) => [
              styles.submitButton,
              { backgroundColor: theme.primary },
              (pressed || isSubmitting || isPickingPhoto) && styles.pressed,
            ]}>
            {isSubmitting ? (
              <ActivityIndicator size="small" color={theme.primaryOn} />
            ) : (
              <SymbolView
                name={{
                  ios: 'checkmark.circle.fill',
                  android: 'save',
                  web: 'save',
                }}
                size={20}
                tintColor={theme.primaryOn}
              />
            )}
            <Text style={[styles.submitButtonText, { color: theme.primaryOn }]}>
              {isSubmitting ? 'Menyimpan...' : submitLabel}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.three,
    paddingBottom: Spacing.five,
    alignItems: 'center',
  },
  innerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    gap: Spacing.three,
  },
  headerCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    gap: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    lineHeight: 19,
  },
  formCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  textArea: {
    minHeight: 88,
  },
  rowFields: {
    flexDirection: 'row',
    gap: 12,
  },
  helperText: {
    fontSize: 12,
    lineHeight: 17,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  gpsButtonText: {
    fontSize: 12,
    fontWeight: '700',
  },
  photoButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  photoPickerButton: {
    flex: 1,
    minWidth: 145,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  photoPickerText: {
    fontSize: 13,
    fontWeight: '700',
  },
  photoStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  previewWrapper: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    gap: 10,
    marginTop: 4,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
  },
  removePhotoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
  },
  removePhotoText: {
    fontSize: 13,
    fontWeight: '700',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: Spacing.three,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
