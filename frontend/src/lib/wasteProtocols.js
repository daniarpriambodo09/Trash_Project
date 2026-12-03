/**
 * Centralized domain definitions for the 6 EcoScan waste classification classes.
 * Class codes match the ONNX model output order:
 * ['glass', 'paper', 'cardboard', 'plastic', 'metal', 'trash']
 */
export const WASTE_PROTOCOLS = [
  {
    code: 'plastic',
    label: 'Plastik',
    image: '/images/sample-plastic.jpg',
    examples: 'Botol PET, kemasan HDPE, gelas plastik, tutup botol PP',
    recyclable: true,
    accent: {
      text: '#1d4ed8',
      bg: '#eff6ff',
      border: '#bfdbfe',
    },
    binColorHex: '#1d4ed8',
    binColorLabel: 'BIRU / KUNING — PLASTIK',
    co2SavedPerKg: 1.5,
    valuePerKgIdr: 3500,
    binStandard: 'Tempat Sampah Daur Ulang — Plastik / Anorganik',
    mapsQuery: 'bank sampah atau pengepul plastik terdekat',
    description:
      'Material polimer sintetis yang memerlukan pemilahan berdasarkan kode resin agar dapat dicacah dan dilebur ulang secara optimal.',
    handling: 'Bilas sisa isi, lepas label serta tutup, lalu pipihkan.',
    acceptedItems: [
      'Botol air mineral & minuman PET (#1)',
      'Botol sampo, deterjen & jerigen HDPE (#2)',
      'Gelas plastik bening & wadah PP (#5)',
    ],
    rejectedContaminants: [
      'Kemasan sachet multilayer & foil snack kotor',
      'Styrofoam / busa polistirena berminyak',
      'Plastik kresek tipis terkontaminasi sisa makanan',
    ],
    protocol: [
      'Periksa kode daur ulang (PET #1, HDPE #2, PP #5) pada bagian dasar wadah.',
      'Bilas sisa cairan atau makanan hingga bersih untuk mencegah kontaminasi bau dan jamur.',
      'Lepaskan tutup serta label film jika berbeda jenis polimer, lalu pipihkan botol untuk menghemat volume.',
    ],
    quickQa: [
      {
        question: 'Perlu lepas label & tutup?',
        answer:
          'Ya. Tutup botol biasanya berbahan PP/HDPE sedangkan badan botol berbahan PET. Memisahkan keduanya meningkatkan kemurnian cacahan plastik.',
      },
      {
        question: 'Bagaimana jika bekas minyak?',
        answer:
          'Bilas dengan sedikit air sabun dan tiriskan. Jika minyak membandel dan lengket (seperti kemasan sachet), masukkan ke residu agar tidak mencemari batch bersih.',
      },
      {
        question: 'Nilai jual bank sampah?',
        answer:
          'Botol PET bening bersih bernilai sekitar Rp 3.500/kg di bank sampah, dan bisa lebih tinggi jika sudah dipress tanpa label.',
      },
    ],
  },
  {
    code: 'paper',
    label: 'Kertas',
    image: '/images/sample-paper.jpg',
    examples: 'Kertas HVS, koran, majalah, dokumen kantor, buku tulis',
    recyclable: true,
    accent: {
      text: '#b45309',
      bg: '#fffbeb',
      border: '#fde68a',
    },
    binColorHex: '#d97706',
    binColorLabel: 'KUNING / BIRU — KERTAS',
    co2SavedPerKg: 0.9,
    valuePerKgIdr: 2500,
    binStandard: 'Tempat Sampah Daur Ulang — Kertas (Biru)',
    mapsQuery: 'bank sampah atau pengepul kertas bekas terdekat',
    description:
      'Serat selulosa kering yang dapat diolah kembali menjadi bubur kertas (pulp) untuk produk kertas daur ulang.',
    handling: 'Pastikan tetap kering dan bebas lapisan plastik atau minyak.',
    acceptedItems: [
      'Kertas HVS putih, catatan & dokumen kantor',
      'Koran bekas, majalah & buku tulis tanpa sampul plastik',
      'Amplop kertas & brosur cetak non-laminasi',
    ],
    rejectedContaminants: [
      'Kertas struk thermal (kasir/ATM) berlapis BPA',
      'Tisu bekas, serbet & handuk kertas basah',
      'Kertas laminasi plastik, stiker & kertas karbon',
    ],
    protocol: [
      'Pastikan kertas dalam kondisi kering dan tidak tercampur sisa makanan atau minyak.',
      'Pisahkan kertas berlapis laminasi plastik, stiker vinil, atau foil logam.',
      'Tumpuk atau ikat rapi tanpa diremas berlebihan agar mudah diproses di fasilitas daur ulang.',
    ],
    quickQa: [
      {
        question: 'Apakah struk kasir bisa didaur ulang?',
        answer:
          'Tidak. Struk thermal mengandung lapisan kimia (BPA/BPS) yang merusak bubur kertas, sehingga harus masuk ke tempat sampah residu.',
      },
      {
        question: 'Bagaimana dengan staples kertas?',
        answer:
          'Staples kecil umumnya dapat disaring saat proses pulping, namun penjepit kertas besar atau binder clip sebaiknya dilepas terlebih dahulu.',
      },
      {
        question: 'Nilai jual kertas di bank sampah?',
        answer:
          'Kertas HVS putih bersih rata-rata bernilai Rp 2.500/kg, sedangkan koran atau kertas campur berada di kisaran Rp 1.500–2.000/kg.',
      },
    ],
  },
  {
    code: 'cardboard',
    label: 'Kardus',
    image: '/images/sample-cardboard.jpg',
    examples: 'Kardus paket e-commerce, boks karton bergelombang, karton kemasan',
    recyclable: true,
    accent: {
      text: '#7c2d12',
      bg: '#fff7ed',
      border: '#fed7aa',
    },
    binColorHex: '#9a3412',
    binColorLabel: 'COKELAT / BIRU — KARDUS',
    co2SavedPerKg: 1.1,
    valuePerKgIdr: 2200,
    binStandard: 'Tempat Sampah Daur Ulang — Kertas & Karton (Biru)',
    mapsQuery: 'bank sampah atau pengepul kardus bekas terdekat',
    description:
      'Karton bergelombang (corrugated fiberboard) dengan serat panjang yang memiliki nilai daur ulang tinggi.',
    handling: 'Lepas selotip plastik dan lipat rata sebelum disetorkan.',
    acceptedItems: [
      'Kardus paket e-commerce & boks logistik kering',
      'Karton kemasan sepatu, elektronik & produk kering',
      'Partisi kardus bergelombang bersih',
    ],
    rejectedContaminants: [
      'Kardus pizza atau boks makanan yang berminyak',
      'Kardus basah, lembap, atau berjamur',
      'Karton kemasan minuman berlapis foil/lilin (Tetra Pak kotor)',
    ],
    protocol: [
      'Lipat dan ratakan seluruh bagian kardus untuk efisiensi ruang penyimpanan dan angkut.',
      'Lepaskan selotip plastik, lakban, staples logam besar, serta stiker label pengiriman.',
      'Pisahkan bagian kardus yang basah atau terkena noda minyak agar tidak merusak kualitas pulp.',
    ],
    quickQa: [
      {
        question: 'Kardus pizza berminyak masuk mana?',
        answer:
          'Bagian yang terkena minyak atau keju harus disobek dan dibuang ke residu. Bagian tutup yang masih bersih tetap dapat didaur ulang.',
      },
      {
        question: 'Apakah lakban harus dilepas?',
        answer:
          'Ya, lakban plastik dan stiker pengiriman sebaiknya dilepas agar tidak menyumbat mesin penyaring serat di pabrik kertas.',
      },
      {
        question: 'Mengapa perlu dilipat rata?',
        answer:
          'Kardus yang dilipat rata menghemat hingga 70% ruang penyimpanan dan memudahkan penimbangan di bank sampah.',
      },
    ],
  },
  {
    code: 'glass',
    label: 'Kaca',
    image: '/images/sample-glass.jpg',
    examples: 'Botol minuman kaca, toples selai, wadah kosmetik kaca',
    recyclable: true,
    accent: {
      text: '#0f766e',
      bg: '#f0fdfa',
      border: '#99f6e4',
    },
    binColorHex: '#0f766e',
    binColorLabel: 'TEAL / HIJAU — KACA',
    co2SavedPerKg: 0.3,
    valuePerKgIdr: 1200,
    binStandard: 'Tempat Sampah Khusus Kaca / Bank Sampah',
    mapsQuery: 'bank sampah atau pengepul botol kaca terdekat',
    description:
      'Material silika anorganik yang dapat dilebur dan didaur ulang berulang kali tanpa penurunan kualitas struktur.',
    handling: 'Kosongkan, bilas bersih, dan pisahkan dari tutup logam.',
    acceptedItems: [
      'Botol minuman kaca bening, hijau & cokelat',
      'Toples kaca selai, saus & bumbu dapur bersih',
      'Botol parfum atau serum berbahan kaca murni',
    ],
    rejectedContaminants: [
      'Cermin pecah, kaca jendela & kaca film otomotif',
      'Lampu bohlam, neon & kaca Pyrex tahan panas',
      'Piring keramik, porselen & gerabah pecah',
    ],
    protocol: [
      'Kosongkan dan bilas bagian dalam botol atau toples kaca hingga bebas sisa cairan.',
      'Pisahkan tutup berbahan logam atau plastik karena memiliki titik lebur berbeda.',
      'Kumpulkan di wadah kokoh terpisah agar tidak pecah dan membahayakan petugas pemilah.',
    ],
    quickQa: [
      {
        question: 'Cermin atau keramik masuk kaca?',
        answer:
          'Tidak. Cermin memiliki lapisan perak dan keramik memiliki titik lebur jauh lebih tinggi, sehingga keduanya harus masuk residu.',
      },
      {
        question: 'Label kertas di botol perlu dilepas?',
        answer:
          'Tidak wajib karena label kertas akan terbakar habis saat peleburan kaca, cukup bilas bagian dalam botol hingga bersih.',
      },
      {
        question: 'Bagaimana jika kaca sudah pecah?',
        answer:
          'Bungkus pecahan kaca dengan kardus tebal atau koran berlapis dan beri tanda jelas sebelum diserahkan ke petugas.',
      },
    ],
  },
  {
    code: 'metal',
    label: 'Logam',
    image: '/images/sample-metal.jpg',
    examples: 'Kaleng minuman aluminium, kaleng makanan baja ringan, tutup logam',
    recyclable: true,
    accent: {
      text: '#3f3f46',
      bg: '#f4f4f5',
      border: '#d4d4d8',
    },
    binColorHex: '#3f3f46',
    binColorLabel: 'ZINC / ABU — LOGAM',
    co2SavedPerKg: 4.5,
    valuePerKgIdr: 12000,
    binStandard: 'Tempat Sampah Daur Ulang — Logam / Anorganik',
    mapsQuery: 'bank sampah atau pengepul kaleng logam aluminium terdekat',
    description:
      'Material aluminium atau baja ringan dengan efisiensi energi daur ulang tinggi dibandingkan penambangan bijih baru.',
    handling: 'Bersihkan sisa isi dan tekan kaleng untuk menghemat ruang.',
    acceptedItems: [
      'Kaleng minuman aluminium (soda/kopi/teh)',
      'Kaleng makanan baja ringan & kaleng biskuit bersih',
      'Tutup botol logam & aluminium foil bersih',
    ],
    rejectedContaminants: [
      'Kaleng aerosol bertekanan (cat semprot/insektisida) berisi gas',
      'Kaleng cat, tiner, atau wadah bahan kimia B3',
      'Baterai bekas & komponen elektronik (masuk e-waste)',
    ],
    protocol: [
      'Bilas bagian dalam kaleng dari sisa minuman, saus, atau minyak makanan.',
      'Tekan atau pipihkan kaleng aluminium secara hati-hati untuk mengurangi volume.',
      'Lipat atau amankan tepi tajam pada kaleng makanan terbuka sebelum dimasukkan ke wadah daur ulang.',
    ],
    quickQa: [
      {
        question: 'Beda kaleng aluminium vs baja?',
        answer:
          'Kaleng minuman umumnya berbahan aluminium (tidak menempel magnet) dengan nilai jual lebih tinggi dibanding kaleng makanan berbahan baja/tinplate.',
      },
      {
        question: 'Kaleng aerosol boleh didaur ulang?',
        answer:
          'Hanya jika benar-benar kosong tanpa tekanan gas dan bukan bekas bahan beracun B3 seperti cat semprot atau pestisida.',
      },
      {
        question: 'Berapa nilai jual kaleng aluminium?',
        answer:
          'Aluminium bersih memiliki nilai ekonomi tinggi di bank sampah, rata-rata berkisar Rp 12.000/kg atau lebih.',
      },
    ],
  },
  {
    code: 'trash',
    label: 'Residu / Umum',
    image: '/images/sample-trash.jpg',
    examples: 'Kemasan multilayer kotor, tisu bekas, popok, residu campuran',
    recyclable: false,
    accent: {
      text: '#b91c1c',
      bg: '#fef2f2',
      border: '#fecaca',
    },
    binColorHex: '#b91c1c',
    binColorLabel: 'MERAH / ABU — RESIDU',
    co2SavedPerKg: 0.0,
    valuePerKgIdr: 0,
    binStandard: 'Tempat Sampah Residu / Umum (Abu-abu / Merah)',
    mapsQuery: 'TPS atau fasilitas pengelolaan sampah terdekat',
    description:
      'Sampah campuran atau material terkontaminasi yang tidak dapat diproses pada jalur daur ulang standar.',
    handling: 'Buang ke tempat sampah residu agar tidak mencemari daur ulang.',
    acceptedItems: [
      'Kemasan sachet multilayer & plastik berminyak',
      'Tisu bekas, kapas, masker sekali pakai & popok',
      'Puntung rokok, residu sapuan & kemasan kotor',
    ],
    rejectedContaminants: [
      'Baterai lithium, lampu TL & limbah elektronik (e-waste)',
      'Limbah medis tajam (jarum suntik) & bahan kimia B3',
      'Botol plastik/kardus/kaleng bersih yang masih bisa didaur ulang',
    ],
    protocol: [
      'Buang langsung ke wadah sampah residu atau tempat sampah umum yang tertutup.',
      'Jangan dicampur ke wadah daur ulang kertas, plastik, kaca, atau logam bersih.',
      'Kurangi penggunaan kemasan sekali pakai berlapis ganda (multilayer) jika tersedia alternatifnya.',
    ],
    quickQa: [
      {
        question: 'Kenapa sachet tidak bisa didaur ulang?',
        answer:
          'Kemasan sachet menggabungkan lapisan plastik dan aluminium foil yang sangat tipis sehingga sulit dipisahkan secara ekonomis.',
      },
      {
        question: 'Baterai bekas masuk residu?',
        answer:
          'Tidak. Baterai, lampu TL, dan elektronik bekas termasuk limbah B3/e-waste yang harus diserahkan ke dropbox khusus B3.',
      },
      {
        question: 'Cara mengurangi sampah residu?',
        answer:
          'Beralih ke kemasan isi ulang ukuran besar, bawa wadah sendiri, dan pisahkan sisa organik untuk dikomposkan.',
      },
    ],
  },
];

export const MODEL_PROFILES = [
  {
    id: 'resnet18',
    label: 'ResNet18 (ONNX • Aktif)',
    shortName: 'ResNet18',
    onnxFile: 'waste_classifier.onnx',
    status: 'active',
    classes: '6 Kelas Standar',
    spec: '224×224 RGB • NCHW Float32',
    desc: 'Arsitektur utama 6 kelas yang aktif digunakan untuk inferensi serverless di Next.js API Routes.',
  },
  {
    id: 'mobilenetv3',
    label: 'MobileNetV3-Large (ONNX • Ready Slot)',
    shortName: 'MobileNetV3-Large',
    onnxFile: 'mobilenetv3_waste.onnx',
    status: 'fallback',
    classes: 'Edge Low-Latency Profile',
    spec: '224×224 RGB • Slot Siap Ekspansi',
    desc: 'Profil ringan untuk perangkat edge. Otomatis fallback ke ResNet18 jika file .onnx belum ditambahkan ke frontend/models/.',
  },
  {
    id: 'yolov8',
    label: 'YOLOv8-Waste Multi-Object (Roadmap / Preview)',
    shortName: 'YOLOv8-Waste',
    onnxFile: 'yolov8_waste.onnx',
    status: 'preview',
    classes: 'Multi-Object Detection (Roadmap)',
    spec: '640×640 RGB • Bounding Box',
    desc: 'Mode pratinjau deteksi banyak objek sekaligus dalam satu frame. Otomatis fallback ke ResNet18 selama file .onnx belum tersedia.',
  },
];

export const WASTE_PROTOCOLS_BY_CODE = Object.fromEntries(
  WASTE_PROTOCOLS.map((item) => [item.code, item])
);
