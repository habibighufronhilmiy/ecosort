import Link from 'next/link';
import Image from 'next/image';
import {
  BookOpen,
  Camera,
  Cpu,
  Database,
  Layers,
  MapPin,
  Recycle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { MotionCard, MotionReveal } from '@/components/ui/motion-primitives';

const AI_PIPELINE = [
  {
    step: 'Model utama',
    name: 'Gemini 3.5 Flash Lite',
    description:
      'Model visi utama yang mengidentifikasi 6 kelas sampah, tingkat keyakinan, dan panduan pembuangan berbahasa Indonesia.',
  },
  {
    step: 'Cadangan',
    name: 'Gemini 3.5 Flash',
    description:
      'Dicoba otomatis saat model utama kena kuota, gangguan server, timeout, atau format JSON tidak lolos validasi Zod.',
  },
  {
    step: 'Fallback lokal',
    name: 'Aturan dasar',
    description:
      'Saat kedua model gagal, aplikasi tidak menebak kelas: hasilnya “tidak dikenali”, tanpa poin, dengan saran memotret ulang.',
  },
];

const SORTING_GUIDES = [
  {
    title: 'Pastikan Bersih & Kering',
    body: 'Bilas sisa minuman pada botol plastik, kaleng, atau kaca lalu keringkan agar tidak mencemari kertas dan kardus.',
    icon: Recycle,
  },
  {
    title: 'Pisahkan Limbah B3',
    body: 'Baterai, lampu neon, obat kedaluwarsa, dan komponen elektronik kecil harus dipisahkan dari sampah rumah tangga biasa.',
    icon: ShieldCheck,
  },
  {
    title: 'Bantu Koreksi Hasil AI',
    body: 'Jika prediksi kurang sesuai, fitur koreksi di kartu hasil menyimpan umpan balik untuk evaluasi akurasi. Koreksi tidak dipakai melatih model secara otomatis.',
    icon: BookOpen,
  },
];

const TEAM_MEMBERS = [
  {
    name: 'Habibi',
    role: 'Backend, AI Router & Deploy',
    scope: 'Arsitektur API, router Gemini 3.5 Flash Lite → 3.5 Flash → fallback, Supabase, dan rilis produksi.',
  },
  {
    name: 'Rafli',
    role: 'Frontend & UX',
    scope: 'Antarmuka mobile-first, alur kamera/upload scan, peta interaktif, dan papan peringkat.',
  },
  {
    name: 'Radit',
    role: 'Data, Content, Docs & Testing',
    scope: 'Dataset sampah, kurasi 49 titik drop point nasional (4 tempat setor + 45 referensi), materi edukasi, dan pengujian.',
  },
];

const TECH_STACK = [
  'Next.js 16 App Router',
  'React 19 & TypeScript Strict',
  'Tailwind CSS v4',
  'Supabase (Postgres & Anonymous Auth)',
  'Vercel AI SDK (Gemini)',
  'Leaflet & OpenStreetMap',
  'Motion & Lucide React',
  'Zod & Vitest',
];

/** About page covering EcoSort AI methodology, sorting education, data sources, and credits. */
export default function TentangPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-12 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Header */}
      <MotionReveal aboveFold>
        <header className="grid grid-cols-1 gap-6 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
              Tentang EcoSort AI
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-on-surface-variant">
              EcoSort AI adalah aplikasi web klasifikasi sampah otomatis untuk tema{' '}
              <strong className="font-semibold text-on-surface">Lingkungan &amp; Keberlanjutan</strong>{' '}
              (IT Competition 2026). Dirancang mobile-first dan tanpa login agar siapa pun bisa
              langsung memilah sampah, memperoleh poin kontribusi, dan menemukan bank sampah atau TPS
              3R terdekat.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'md' })}>
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Coba Scan Sampah</span>
              </Link>
              <Link href="/map" className={buttonVariants({ variant: 'outline', size: 'md' })}>
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Jelajahi Drop Point</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-40 w-full overflow-hidden rounded-xl border border-outline-variant sm:h-56">
              <Image
                src="/images/hero-recyclables.jpg"
                alt="Ilustrasi botol kaca dan kardus bersih di atas permukaan terang"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-primary/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-eco-accent">
                  Tema
                </p>
                <p className="text-sm font-semibold text-on-primary">
                  Lingkungan &amp; Keberlanjutan
                </p>
              </div>
            </div>
          </div>
        </header>
      </MotionReveal>

      {/* AI Router Methodology */}
      <section
        id="metodologi-ai"
        aria-labelledby="metodologi-heading"
        className="scroll-mt-24 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <Cpu className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 id="metodologi-heading" className="font-display text-2xl font-semibold text-on-surface">
            Metodologi AI Router &amp; Privasi
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {AI_PIPELINE.map((item, idx) => (
            <MotionCard key={item.step} aboveFold delay={idx * 0.06} className="p-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
                {item.step}
              </p>
              <h3 className="mt-2 text-lg font-semibold text-on-surface">{item.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                {item.description}
              </p>
            </MotionCard>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MotionCard delay={0.05} className="p-5">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="text-base font-semibold text-on-surface">
                Koreksi Pengguna untuk Evaluasi
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              Gambar dikecilkan ke maksimal 512px sebelum dianalisis. Bila hasil kurang tepat,
              koreksi pengguna dicatat ke tabel <code className="font-mono text-xs">scan_feedback</code>{' '}
              sebagai bahan evaluasi. Koreksi tidak dipakai melatih model secara otomatis.
            </p>
          </MotionCard>

          <MotionCard delay={0.1} className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="text-base font-semibold text-on-surface">
                Foto Dikirim ke Gemini
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              Foto yang kamu pilih dikirim ke Gemini (Google) untuk diklasifikasi. Yang disimpan
              di database hanya hasil klasifikasi — kelas, tingkat keyakinan, dan waktu scan.
              File foto tidak disimpan kecuali kamu memberi izin lewat opsi penyimpanan untuk
              evaluasi.
            </p>
          </MotionCard>

          <MotionCard delay={0.15} className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="text-base font-semibold text-on-surface">
                Tanpa Login &amp; Bebas Data Pribadi
              </h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              Menggunakan Supabase Anonymous Auth sehingga tidak meminta nama asli, alamat rumah,
              atau nomor telepon. Seluruh akses database diamankan lewat Row Level Security (RLS)
              dan service role di sisi server.
            </p>
          </MotionCard>
        </div>
      </section>

      {/* Sorting Education */}
      <section aria-labelledby="edukasi-heading" className="space-y-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 id="edukasi-heading" className="font-display text-2xl font-semibold text-on-surface">
            Panduan Singkat Pemilahan Sampah
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SORTING_GUIDES.map((guide, idx) => {
            const Icon = guide.icon;
            return (
              <MotionCard key={guide.title} delay={idx * 0.06} className="p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-container text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 text-base font-semibold text-on-surface">{guide.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-on-surface-variant">
                  {guide.body}
                </p>
              </MotionCard>
            );
          })}
        </div>
      </section>

      {/* Data Sources, Team & Stack */}
      <section aria-labelledby="sumber-heading" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 id="sumber-heading" className="font-display text-2xl font-semibold text-on-surface">
              Tim Pengembang
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {TEAM_MEMBERS.map((member, idx) => (
              <MotionCard key={member.name} delay={idx * 0.05} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-on-surface">{member.name}</h3>
                  <Badge variant="default">{member.role}</Badge>
                </div>
                <p className="mt-1.5 text-sm text-on-surface-variant">{member.scope}</p>
              </MotionCard>
            ))}
          </div>
        </div>

        <div id="sumber-data" className="scroll-mt-24 space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold text-on-surface">
              Sumber Data &amp; Teknologi
            </h2>
          </div>

          <MotionCard className="space-y-4 p-5">
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-on-surface">Referensi Data</h3>
              <ul className="list-disc space-y-1 pl-4 text-sm text-on-surface-variant">
                <li>Kurasi 4 bank sampah/TPS 3R Indramayu (sumber DLH) dan 45 TPA/TPST dari OpenStreetMap; rinciannya di dokumentasi data.</li>
                <li>Panduan pemilahan sampah merujuk referensi KLHK &amp; Waste4Change.</li>
                <li>Dataset 60 foto dari Wikimedia Commons (52 lolos kurasi, 8 ditolak), bukan foto HP warga.</li>
              </ul>
            </div>

            <div className="space-y-2 border-t border-outline-variant pt-4">
              <h3 className="text-sm font-semibold text-on-surface">Teknologi &amp; Lisensi</h3>
              <div className="flex flex-wrap gap-1.5">
                {TECH_STACK.map((item) => (
                  <Badge key={item} variant="neutral">
                    {item}
                  </Badge>
                ))}
              </div>
              <p className="pt-1 text-xs text-on-surface-variant">
                Daftar lengkap atribut pustaka dan aset pihak ketiga tercatat di{' '}
                <code className="font-mono">CREDITS.md</code>.
              </p>
            </div>
          </MotionCard>
        </div>
      </section>
    </div>
  );
}
