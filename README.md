# Catlas: UGM Cat & Jogging Atlas

## a. Nama Produk
**Catlas (UGM Cat & Jogging Atlas)**

---

## b. Deskripsi Produk
**Catlas** adalah aplikasi *mobile* berbasis **React Native (Expo)** yang memadukan pemetaan spasial partisipatif titik keberadaan kucing di lingkungan Universitas Gadjah Mada dengan fitur pelacakan rute *jogging* secara *real-time*. Aplikasi ini membantu sivitas akademika dan komunitas pecinta kucing UGM dalam mengenali sebaran dan area jelajah kucing kampus sekaligus merekam serta berbagi rute *jogging* di kawasan UGM.

Fitur utama yang tersedia meliputi:
- **Peta Interaktif & Layer Control (ON/OFF):** Mengaktifkan/menonaktifkan layer Titik Kucing (*Cluster*), Area Buffer Jelajah, Rute Kucing UGM (Resmi), Rute Jogging Komunitas, dan Live Tracking.
- **Marker Clustering & Buffer Area:** Pengelompokan otomatis titik kucing yang berdekatan saat *zoom out* serta visualisasi radius pergerakan kucing menggunakan lingkaran *buffer* oranye.
- **Input & CRUD Titik Kucing:** Tambah, ubah, dan hapus data lokasi kucing (beserta unggah foto Base64) baik melalui tombol `+` maupun dengan **mengetuk langsung titik di peta**.
- **Rute Kucing UGM & Live GPS Tracking:** Menampilkan rute resmi hasil konversi data GPX serta merekam rute *jogging* baru secara *real-time* untuk diunggah sebagai Rute Komunitas (atau dibatalkan/dihapus jika tidak jadi disimpan).

---

## c. Komponen Pembangun Produk
- **Framework Mobile:** React Native dengan Expo (Expo Router & Bottom Tab Navigation)
- **WebGIS & Peta Interaktif:** LeafletJS, `Leaflet.markercluster`, dan `react-native-webview`
- **Backend & Database:** Firebase Realtime Database (`points/` untuk lokasi kucing dan `routes/` untuk data rute *jogging*)
- **Sensor & Perangkat:** `expo-location` (pelacakan GPS *real-time*) dan `expo-image-picker` (pengambilan foto kamera/galeri)
- **Ikonografi:** FontAwesome 6 (`@react-native-vector-icons/fontawesome6`)
- **Lingkungan Pengembangan:** Visual Studio Code / Antigravity IDE, Android Emulator / Expo Go, Git & GitHub

---

## d. Sumber Data
- **Rute Kucing UGM (Official Route):** File GPX (*RUTE KUCING UGM*, 194 titik koordinat) bersumber dari [ViewGPX — Rute Kucing UGM]([https://viewgpx.com/route/ABaBq6IM](https://www.viewgpx.com/route/ABaBq6lM)) (© OpenStreetMap Contributors).
- **Titik Sebaran Kucing UGM:** Kombinasi data survei awal dan data simulasi (*dummy*) sebaran komunitas di kawasan kampus UGM (GSP, Lembah UGM, Wisdom Park, Masjid Kampus, Sekolah Vokasi, dan Bundaran UGM) untuk memperlihatkan fitur *Marker Clustering* dan *Buffer Area*.
- **Rute Komunitas:** Data partisipatif yang direkam dan diunggah langsung oleh pengguna melalui fitur *Live GPS Tracking* di dalam aplikasi.

---

## e. Tangkapan Layar Komponen Penting Produk

| Beranda | Peta Interaktif & Layer Control | Live Tracking Rute |
| :---: | :---: | :---: |
| ![Beranda](assets/screenshots/home.png) | ![Peta Interaktif](assets/screenshots/map.png) | ![Live Tracking](assets/screenshots/tracking.png) |

| Data Titik Kucing | Data Rute Jogging |
| :---: | :---: |
| ![Data Kucing](assets/screenshots/data-kucing.png) | ![Data Rute](assets/screenshots/data-rute.png) |

---

## Pengembang
- **Nama:** Auralia Laksa Aji
- **NIM:** 24/539992/SV/24735
- **Program Studi:** Sistem Informasi Geografis, Sekolah Vokasi, Universitas Gadjah Mada
- **Mata Kuliah:** Praktikum Pemrograman Geospasial: Perangkat Bergerak Lanjut (PRAK PGPBL) — 2026
