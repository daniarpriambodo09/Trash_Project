export const WASTE_CATEGORIES = [
  {
    code: 'plastic',
    label: 'Plastik',
    examples: 'Botol PET, kemasan HDPE, gelas plastik',
    handling: 'Bilas sisa isi, lepas label serta tutup, lalu pipihkan.',
    recyclable: true,
    description:
      'Material polimer sintetis yang memerlukan pemilahan berdasarkan kode resin sebelum didaur ulang.',
    protocol: [
      'Periksa kode daur ulang (PET/HDPE/PP) pada bagian dasar wadah.',
      'Bilas sisa cairan atau makanan agar tidak mengontaminasi material lain.',
      'Lepaskan tutup dan label plastik jika berbeda jenis polimer.',
    ],
  },
  {
    code: 'paper',
    label: 'Kertas',
    examples: 'Kertas HVS, koran, majalah, dokumen',
    handling: 'Pastikan tetap kering dan bebas lapisan plastik atau minyak.',
    recyclable: true,
    description:
      'Serat selulosa bersih yang dapat diproses ulang menjadi bubur kertas untuk produk kertas baru.',
    protocol: [
      'Pastikan kertas dalam kondisi kering dan tidak tercampur residu basah.',
      'Pisahkan kertas berlapis laminasi plastik atau foil logam.',
      'Tumpuk atau lipat rapi untuk meminimalkan volume penyimpanan.',
    ],
  },
  {
    code: 'cardboard',
    label: 'Kardus',
    examples: 'Kardus paket, boks karton bergelombang',
    handling: 'Lepas selotip plastik dan lipat rata sebelum disetorkan.',
    recyclable: true,
    description:
      'Karton bergelombang berdaya serap tinggi yang efisien untuk didaur ulang menjadi kemasan baru.',
    protocol: [
      'Ratakan kardus untuk menghemat ruang pengangkutan dan penyimpanan.',
      'Lepaskan selotip, lakban plastik, serta stiker pengiriman.',
      'Pisahkan bagian kardus yang terkena tumpahan minyak atau makanan.',
    ],
  },
  {
    code: 'glass',
    label: 'Kaca',
    examples: 'Botol minuman kaca, toples selai, wadah kaca',
    handling: 'Kosongkan, bilas bersih, dan pisahkan dari tutup logam.',
    recyclable: true,
    description:
      'Material silika yang dapat dilebur dan didaur ulang berulang kali tanpa penurunan kualitas.',
    protocol: [
      'Bilas botol atau toples kaca hingga bebas dari sisa cairan.',
      'Pisahkan tutup berbahan logam atau plastik sebelum pengumpulan.',
      'Simpan terpisah dari sampah lain untuk mencegah pecahan berbahaya.',
    ],
  },
  {
    code: 'metal',
    label: 'Logam',
    examples: 'Kaleng aluminium, kaleng makanan, tutup logam',
    handling: 'Bersihkan sisa isi dan tekan kaleng untuk menghemat ruang.',
    recyclable: true,
    description:
      'Material aluminium atau baja ringan bernilai ekonomi tinggi yang dapat dilebur kembali.',
    protocol: [
      'Bersihkan bagian dalam kaleng dari sisa minuman atau makanan.',
      'Tekan atau pipihkan kaleng aluminium agar ringkas saat dikumpulkan.',
      'Pastikan tidak ada benda tajam terbuka yang membahayakan petugas.',
    ],
  },
  {
    code: 'trash',
    label: 'Residu / Umum',
    examples: 'Kemasan multilayer kotor, tisu bekas, residu campuran',
    handling: 'Buang ke tempat sampah residu agar tidak mencemari daur ulang.',
    recyclable: false,
    description:
      'Sampah campuran atau terkontaminasi yang tidak ekonomis atau tidak dapat diproses pada fasilitas daur ulang standar.',
    protocol: [
      'Buang langsung ke wadah sampah residu atau tempat sampah umum.',
      'Jangan dicampur ke wadah kertas, plastik, atau kaca daur ulang.',
      'Kurangi penggunaan kemasan sekali pakai berlapis ganda bila memungkinkan.',
    ],
  },
];

export const WASTE_BY_CODE = Object.fromEntries(
  WASTE_CATEGORIES.map((item) => [item.code, item])
);
