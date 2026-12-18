import { db } from '@/config/firebaseConfig';
import { FontAwesome6 } from '@react-native-vector-icons/fontawesome6';
import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { push, ref } from 'firebase/database';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

const webmap = require('../../../assets/html/map.html');

export default function MapWebViewScreen() {
  const webviewRef = useRef<WebView>(null);
  const watchSubRef = useRef<Location.LocationSubscription | null>(null);

  const [isTracking, setIsTracking] = useState(false);
  const [trackedCoords, setTrackedCoords] = useState<number[][]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [routeName, setRouteName] = useState('');
  const [routeDesc, setRouteDesc] = useState('');

  const discardTrackedRoute = () => {
    setModalVisible(false);
    setRouteName('');
    setRouteDesc('');
    setTrackedCoords([]);
    // Hapus garis pink & marker posisi user di Leaflet
    webviewRef.current?.injectJavaScript(`updateLiveTrack(0, 0, true); true;`);
  };

  const handleWebViewMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'add_point_from_map' && data.coordinates) {
        router.push({
          pathname: '/forminputlocation',
          params: { coordinates: data.coordinates },
        });
      }
    } catch {
      // Abaikan pesan yang bukan JSON
    }
  };
  // Bersihkan subscription GPS jika halaman ditutup
  useEffect(() => {
    return () => {
      if (watchSubRef.current) {
        watchSubRef.current.remove();
      }
    };
  }, []);

  // Mulai merekam rute jogging secara real-time
  const startTracking = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Izin Ditolak',
          'Aktifkan izin lokasi agar Catlas dapat merekam rute jogging Anda.'
        );
        return;
      }

      setTrackedCoords([]);
      webviewRef.current?.injectJavaScript(`updateLiveTrack(0, 0, true); true;`);
      setIsTracking(true);

      watchSubRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,   // Ambil titik tiap 3 detik
          distanceInterval: 5,  // atau tiap berpindah 5 meter
        },
        (loc) => {
          const { latitude, longitude } = loc.coords;
          setTrackedCoords((prev) => [...prev, [latitude, longitude]]);
          webviewRef.current?.injectJavaScript(
            `updateLiveTrack(${latitude}, ${longitude}, false); true;`
          );
        }
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Error GPS', 'Gagal memulai pelacakan lokasi.');
      setIsTracking(false);
    }
  };

  // Hentikan rekaman & buka modal simpan
  const stopTracking = () => {
    if (watchSubRef.current) {
      watchSubRef.current.remove();
      watchSubRef.current = null;
    }
    setIsTracking(false);

    if (trackedCoords.length < 2) {
      Alert.alert(
        'Rute Terlalu Pendek',
        'Minimal terekam 2 titik koordinat untuk menyimpan rute baru.'
      );
      return;
    }
    setModalVisible(true);
  };

  // Simpan hasil tracking ke Firebase node routes/
  const saveRouteToFirebase = () => {
    if (!routeName.trim()) {
      Alert.alert('Validasi', 'Nama rute wajib diisi.');
      return;
    }

    const routesRef = ref(db, 'routes/');
    push(routesRef, {
      name: routeName.trim(),
      description: routeDesc.trim(),
      type: 'community',
      coordinates: trackedCoords,
      createdAt: new Date().toISOString(),
    })
      .then(() => {
        Alert.alert(
          'Berhasil',
          'Rute jogging baru berhasil diunggah dan tampil di peta komunitas!'
        );
        setModalVisible(false);
        setRouteName('');
        setRouteDesc('');
        setTrackedCoords([]);
        webviewRef.current?.injectJavaScript(`updateLiveTrack(0, 0, true); true;`);
      })
      .catch((err) => {
        console.error(err);
        Alert.alert('Error', 'Gagal menyimpan rute ke Firebase.');
      });
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webviewRef}
        style={styles.webview}
        source={webmap}
        javaScriptEnabled
        domStorageEnabled
        onMessage={handleWebViewMessage}
      />

      {/* Panel Kontrol Live Tracking di Kanan Atas */}
      <View style={styles.trackPanel}>
        {!isTracking ? (
          <TouchableOpacity style={styles.startBtn} onPress={startTracking}>
            <FontAwesome6 name="person-running" size={16} iconStyle="solid" color="#fff" />
            <Text style={styles.btnText}> Mulai Track Rute</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.stopBtn} onPress={stopTracking}>
            <FontAwesome6 name="stop" size={16} iconStyle="solid" color="#fff" />
            <Text style={styles.btnText}> Stop ({trackedCoords.length} titik)</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tombol FAB Tambah Titik Kucing */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/forminputlocation')}
      >
        <FontAwesome6 name="plus" size={24} iconStyle="solid" color="#fff" />
      </TouchableOpacity>

      {/* Modal Form Simpan Rute Jogging Baru */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Simpan Rute Jogging Baru</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama rute (misal: Jogging Sore Wisdom Park)"
              value={routeName}
              onChangeText={setRouteName}
            />
            <TextInput
              style={[styles.input, { height: 84, textAlignVertical: 'top' }]}
              placeholder="Deskripsi rute (jarak, spot kucing yang ditemui)"
              multiline
              value={routeDesc}
              onChangeText={setRouteDesc}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#6c757d' }]}
                onPress={discardTrackedRoute}
              >
                <Text style={styles.btnText}>Batal & Hapus</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#28a745' }]}
                onPress={saveRouteToFirebase}
              >
                <Text style={styles.btnText}>Unggah Rute</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webview: { flex: 1 },
  trackPanel: { position: 'absolute', top: 16, right: 16 },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28a745',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 25,
    elevation: 5,
  },
  stopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc3545',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 25,
    elevation: 5,
  },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 25,
    backgroundColor: '#0275d8',
    borderRadius: 30,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  modalBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
});