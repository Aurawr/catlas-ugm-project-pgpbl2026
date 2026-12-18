export type DummyCatPoint = {
  id: string;
  name: string;
  coordinates: string;
  description: string;
  accuration: string;
  bufferRadius: number;
};

export const DUMMY_CATS_UGM: DummyCatPoint[] = [
  {
    id: 'dummy_cat_1',
    name: 'Oren GSP Timur',
    coordinates: '-7.77072,110.37825',
    description: 'Kucing oren gemuk, ramah, sering tidur di tangga timur GSP sore hari',
    accuration: '5.0 m',
    bufferRadius: 30,
  },
  {
    id: 'dummy_cat_2',
    name: 'Belang GSP Barat',
    coordinates: '-7.77068,110.37745',
    description: 'Kucing belang tiga (calico), suka minta makan dekat parkiran sepeda',
    accuration: '4.5 m',
    bufferRadius: 25,
  },
  {
    id: 'dummy_cat_3',
    name: 'Abu-abu Taman GSP',
    coordinates: '-7.77085,110.37795',
    description: 'Kucing abu-abu tenang, sering berjemur di bangku taman utara GSP',
    accuration: '6.0 m',
    bufferRadius: 30,
  },
  {
    id: 'dummy_cat_4',
    name: 'Hitam Putih Lembah',
    coordinates: '-7.77255,110.37985',
    description: 'Kucing tuxedo lincah, sering muncul di sekitar jalan setapak Lembah UGM',
    accuration: '5.0 m',
    bufferRadius: 35,
  },
  {
    id: 'dummy_cat_5',
    name: 'Krem Gazebo Lembah',
    coordinates: '-7.77242,110.38065',
    description: 'Kucing krem pemalu, biasa berteduh di bawah gazebo kayu dekat danau',
    accuration: '5.5 m',
    bufferRadius: 30,
  },
  {
    id: 'dummy_cat_6',
    name: 'Oren Putih Masjid Kampus',
    coordinates: '-7.77341,110.37764',
    description: 'Kucing ramah di selasar timur Masjid Kampus UGM, dekat tempat wudhu',
    accuration: '4.0 m',
    bufferRadius: 25,
  },
  {
    id: 'dummy_cat_7',
    name: 'Calico Wisdom Park',
    coordinates: '-7.76895,110.38205',
    description: 'Sering terlihat di pinggir jalur jogging Wisdom Park pagi dan sore',
    accuration: '5.0 m',
    bufferRadius: 40,
  },
  {
    id: 'dummy_cat_8',
    name: 'Milo Parkir Wisdom Park',
    coordinates: '-7.76845,110.38275',
    description: 'Kucing jantan aktif berwarna cokelat muda, sering menyapa pelari',
    accuration: '5.0 m',
    bufferRadius: 35,
  },
  {
    id: 'dummy_cat_9',
    name: 'Bubu Sekolah Vokasi',
    coordinates: '-7.77485,110.37451',
    description: 'Kucing gempal favorit mahasiswa SV UGM, biasa tidur di dekat kantin',
    accuration: '4.5 m',
    bufferRadius: 25,
  },
  {
    id: 'dummy_cat_10',
    name: 'Kiko Bundaran UGM',
    coordinates: '-7.77542,110.37738',
    description: 'Kucing belang abu-putih, sering nongkrong dekat pos keamanan',
    accuration: '6.0 m',
    bufferRadius: 30,
  },
];
