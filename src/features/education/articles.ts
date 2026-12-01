import type { Article } from './types';

/**
 * Static education content. Indonesian copy is intentional: this is user-facing
 * text (AGENTS.md section 3), and slugs stay English for URLs.
 *
 * ASCII-only on purpose. Accented and typographic characters (em dash, arrow,
 * middle dot) render correctly in a UTF-8 checkout but show up as mojibake in
 * terminals and editors that assume a legacy codepage, which is what happened
 * in review. Plain ASCII removes the whole class of problem.
 *
 * Accuracy matters more than volume here. Every claim about handling a waste
 * type is a general practice, not a regulation citation; anything that depends
 * on local rules is phrased as "cek aturan setempat".
 */
export const ARTICLES: Article[] = [
  {
    slug: 'cara-memilah-sampah-rumah-tangga',
    title: 'Cara Memilah Sampah Rumah Tangga',
    summary:
      'Langkah praktis memisahkan sampah organik, anorganik, dan B3 di rumah, tanpa perlu alat khusus.',
    category: 'pemilahan',
    minutes: 6,
    updated: '2026-12-01',
    sections: [
      {
        heading: 'Kenapa pemilahan dimulai dari rumah',
        paragraphs: [
          'Sebagian besar sampah yang berakhir di tempat pembuangan akhir sebenarnya masih bisa diolah. Masalahnya, begitu sampah organik, plastik, kertas, dan kaca tercampur dalam satu kantong, biaya memisahkannya kembali jauh lebih besar daripada memisahkan sejak awal.',
          'Sampah organik yang tercampur sampah lain juga mempercepat pembusukan dan menghasilkan air lindi yang mencemari tanah. Memisahkan satu kantong di dapur mencegah masalah yang jauh lebih mahal di hilir.',
        ],
      },
      {
        heading: 'Siapkan tiga wadah, bukan tujuh',
        paragraphs: [
          'Pemilahan yang terlalu rumit biasanya berhenti setelah beberapa hari. Mulailah dari tiga wadah yang paling sering dipakai, lalu tambah hanya jika sudah terbiasa.',
        ],
        steps: [
          'Wadah 1 - organik: sisa makanan, kulit buah, daun, dan ranting kecil.',
          'Wadah 2 - anorganik: plastik, kertas, kaleng, dan kaca. Bisa dicampur dulu, dipisah lebih rinci saat diserahkan ke bank sampah.',
          'Wadah 3 - B3: baterai, lampu, obat kedaluwarsa, dan barang elektronik kecil. Ini yang paling berbahaya jika tercampur.',
        ],
      },
      {
        heading: 'Bersihkan sebelum dibuang',
        paragraphs: [
          'Botol plastik dan kaleng sebaiknya dibilas dan dikeringkan. Sisa minuman atau makanan di dalamnya membuat kertas di sekitarnya basah dan tidak bisa didaur ulang, serta memicu bau dan lalat.',
          'Tidak perlu sampai steril. Membuang sisa isi dan membilas sekali sudah cukup untuk menjaga kualitas material.',
        ],
      },
      {
        heading: 'Kesalahan yang paling sering terjadi',
        paragraphs: [
          'Membuang tisu bekas makanan ke wadah kertas adalah kesalahan umum. Tisu yang terkena minyak atau sisa makanan tidak bisa didaur ulang menjadi kertas baru dan lebih tepat masuk sampah organik atau residu.',
          'Kesalahan kedua adalah memasukkan kantong plastik berisi sampah lain ke wadah daur ulang. Isi kantong tidak akan pernah disortir; petugas hanya melihat satu kantong plastik dan membuangnya ke residu.',
        ],
      },
    ],
    sources: [
      { label: 'Kementerian Lingkungan Hidup dan Kehutanan (KLHK) - panduan pengelolaan sampah rumah tangga', url: 'https://www.menlhk.go.id/' },
      { label: 'Waste4Change - panduan pemilahan sampah', url: 'https://waste4change.com/blog/' },
    ],
  },
  {
    slug: 'cara-mendaur-ulang-plastik',
    title: 'Cara Mendaur Ulang Plastik di Rumah',
    summary:
      'Membedakan jenis plastik yang masih bernilai jual, menyiapkan botol dan kemasan agar diterima bank sampah, serta menghindari kontaminasi.',
    category: 'daur-ulang',
    minutes: 7,
    updated: '2026-12-01',
    sections: [
      {
        heading: 'Tidak semua plastik bernilai sama',
        paragraphs: [
          'Botol PET (biasanya kode 1) dan botol HDPE (kode 2) memiliki pasar daur ulang yang jelas di Indonesia. Keduanya dibeli bank sampah dan pengepul karena bisa diolah kembali menjadi serat atau bijih plastik.',
          'Kantong kresek, sachet, dan styrofoam berkode 6 atau 7 jauh lebih sulit didaur ulang. Nilainya rendah dan sering berakhir di residu, meskipun pada suhu tinggi bisa diolah menjadi bahan bakar alternatif oleh fasilitas tertentu.',
        ],
      },
      {
        heading: 'Menyiapkan botol agar diterima',
        paragraphs: [
          'Bank sampah umumnya menolak botol yang masih berisi cairan, masih berlabel tebal, atau tercampur tutup berwarna berbeda tanpa dipisah.',
        ],
        steps: [
          'Kosongkan sisa minuman dan bilas sekali.',
          'Lepas tutup dan cincin tutup. Tutup dikumpulkan terpisah karena jenis plastiknya berbeda dari badan botol.',
          'Keringkan sebelum dimasukkan ke wadah agar tidak berjamur selama penyimpanan.',
          'Remas atau pipihkan botol jika tempat penyimpanan terbatas. Ini juga mengurangi volume pengangkutan.',
        ],
      },
      {
        heading: 'Contoh yang sering ditanyakan',
        paragraphs: [
          'Gelas plastik bekas minuman kemasan termasuk PET dan umumnya diterima, asal bersih. Sedotan dan pengaduk plastik tidak, karena terlalu kecil untuk disortir dan menyumbat mesin.',
          'Kemasan sachet tetap menjadi masalah meski sudah dibilas. Beberapa merek punya program pengembalian kemasan; kalau tidak ada, sachet masuk residu.',
        ],
      },
      {
        heading: 'Hindari kontaminasi',
        paragraphs: [
          'Satu botol berisi minyak atau sabun bisa mencemari satu karung plastik daur ulang. Ini alasan utama pengepul menolak karung yang tampak basah atau berbau.',
          'Simpan plastik kering di tempat yang tidak terkena hujan. Plastik yang sudah terkena air hujan berkali-kali lebih cepat rusak dan turun nilainya.',
        ],
      },
    ],
    sources: [
      { label: 'Waste4Change - panduan daur ulang plastik', url: 'https://waste4change.com/blog/' },
      { label: 'KLHK - hierarki pengelolaan sampah: kurangi, pakai ulang, daur ulang', url: 'https://www.menlhk.go.id/' },
    ],
  },
  {
    slug: 'cara-menangani-sampah-b3',
    title: 'Cara Menangani Sampah B3 Rumah Tangga',
    summary:
      'Baterai, lampu, obat kedaluwarsa, dan elektronik kecil tidak boleh masuk tempat sampah biasa. Ini cara aman menyimpannya sebelum diserahkan.',
    category: 'b3',
    minutes: 5,
    updated: '2026-12-01',
    sections: [
      {
        heading: 'Apa yang termasuk B3 rumah tangga',
        paragraphs: [
          'B3 (Bahan Berbahaya dan Beracun) bukan hanya limbah pabrik. Rumah tangga menghasilkan B3 setiap hari: baterai bekas, lampu neon dan LED rusak, obat kedaluwarsa, termometer, cat, pestisida, dan barang elektronik kecil.',
          'Yang membuatnya berbahaya adalah kandungan logam berat dan bahan kimia yang bisa meresap ke tanah dan air tanah, atau terbakar dan melepaskan gas beracun.',
        ],
      },
      {
        heading: 'Cara menyimpan sebelum diserahkan',
        paragraphs: [
          'Masalah paling sering adalah penumpukan. Satu kantong berisi macam-macam B3 tanpa pemisahan membuat petugas tidak bisa menanganinya dengan aman.',
        ],
        steps: [
          'Pisahkan baterai ke wadah kering. Tempelkan selotip pada kutub baterai lithium agar tidak terjadi korsleting.',
          'Bungkus lampu dengan kertas atau kardus bekas supaya tidak pecah selama penyimpanan.',
          'Simpan obat kedaluwarsa di wadah tertutup, buang dari kemasan aslinya, dan jangan dilarutkan ke saluran air.',
          'Simpan di tempat kering yang tidak terjangkau anak-anak dan hewan peliharaan.',
        ],
      },
      {
        heading: 'Diserahkan ke mana',
        paragraphs: [
          'Tidak semua wilayah punya fasilitas B3. Kanal yang paling realistis: titik pengumpulan bank sampah tertentu, layanan pengembalian produk dari produsen, atau dinas lingkungan hidup setempat.',
          'Sebelum berangkat, cek apakah fasilitas tersebut memang menerima jenis B3 yang kamu simpan. Banyak orang membawa campuran dan akhirnya ditolak di lokasi.',
          'Peraturan pengelolaan B3 berbeda tiap daerah, jadi pastikan lewat kanal resmi pemerintah daerah dan jangan berpatokan pada artikel umum.',
        ],
      },
      {
        heading: 'Yang jangan dilakukan',
        paragraphs: [
          'Jangan membakar B3 di rumah. Pembakaran baterai dan lampu melepaskan logam berat dan dioksin yang jauh lebih berbahaya daripada membuangnya dengan cara biasa.',
          'Jangan mencampur B3 ke sampah organik walau hanya sedikit, dan jangan membuang baterai ke saluran air atau lubang tanah.',
        ],
      },
    ],
    sources: [
      { label: 'KLHK - pengelolaan limbah B3 dan limbah domestik', url: 'https://www.menlhk.go.id/' },
      { label: 'Dinas Lingkungan Hidup setempat - cek kanal penerimaan B3' },
    ],
  },
];

/** Lookup by slug. Returns undefined for unknown slugs. */
export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((article) => article.slug === slug);
}

/** Nearest article slugs for "baca juga". Never returns the current slug. */
export function getRelatedArticles(slug: string, limit = 2): Article[] {
  const current = getArticle(slug);
  if (!current) return [];
  return ARTICLES.filter(
    (article) => article.slug !== slug && article.category !== current.category
  ).slice(0, limit);
}