import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  FileText,
  Leaf,
  MapPin,
  Recycle,
  Sparkles,
  Trophy,
  Wine,
  Wrench,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { MotionCard, MotionReveal } from '@/components/ui/motion-primitives';

const CAPABILITIES = [
  {
    title: '6 Kategori',
    description: 'Organik, Plastik, Kertas, Logam, Kaca, dan B3',
  },
  {
    title: 'AI Router',
    description: 'Otomatis berpindah Gemini, Groq, hingga fallback lokal',
  },
  {
    title: 'Tanpa Login',
    description: 'Langsung pakai dengan profil anonim & poin kontribusi',
  },
];

const HOW_IT_WORKS = [
  {
    step: 'LANGKAH 01',
    title: 'Foto atau Unggah Sampah',
    description: 'Buka halaman Scan lalu ambil gambar langsung dari kamera atau galeri perangkatmu.',
    icon: Camera,
    active: true,
  },
  {
    step: 'LANGKAH 02',
    title: 'Dapatkan Panduan Pilah',
    description: 'AI menampilkan jenis sampah, tingkat keyakinan, dan langkah pembuangan yang tepat.',
    icon: Sparkles,
    active: false,
  },
  {
    step: 'LANGKAH 03',
    title: 'Kumpulkan Poin & Setor',
    description: 'Simpan riwayat untuk meraih poin dan temukan drop point daur ulang terdekat di peta.',
    icon: MapPin,
    active: false,
  },
];

const WASTE_CATEGORIES = [
  {
    name: 'Organik',
    examples: 'Sisa makanan, daun kering, kulit buah',
    hint: 'Cocok untuk kompos atau biopori',
    icon: Leaf,
    isDanger: false,
  },
  {
    name: 'Plastik',
    examples: 'Botol minum, kemasan bersih, gelas plastik',
    hint: 'Bilas dan pipihkan sebelum disetor',
    icon: Recycle,
    isDanger: false,
  },
  {
    name: 'Kertas',
    examples: 'Kardus, koran, kertas HVS, karton',
    hint: 'Pastikan tetap kering dan tidak berminyak',
    icon: FileText,
    isDanger: false,
  },
  {
    name: 'Logam',
    examples: 'Kaleng minuman, tutup botol besi, aluminium',
    hint: 'Kosongkan isi dan bilas singkat',
    icon: Wrench,
    isDanger: false,
  },
  {
    name: 'Kaca',
    examples: 'Botol kaca, toples selai, pecahan kaca terbungkus',
    hint: 'Pisahkan dan kemas aman agar tidak melukai',
    icon: Wine,
    isDanger: false,
  },
  {
    name: 'B3 (Berbahaya)',
    examples: 'Baterai, lampu neon, obat kedaluwarsa, elektronik kecil',
    hint: 'Jangan campur ke sampah rumah tangga biasa',
    icon: AlertTriangle,
    isDanger: true,
  },
];

/** Editorial botanical landing page introducing EcoSort AI and core flows. */
export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Hero Copy & Capabilities */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <div className="flex flex-col gap-4">
              <MotionReveal aboveFold delay={0}>
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
                  Tanpa Login · Klasifikasi Sampah Otomatis
                </p>
              </MotionReveal>

              <MotionReveal aboveFold delay={0.1}>
                <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-on-surface sm:text-4xl lg:text-[52px] lg:leading-[58px]">
                  Pilah Sampah Lebih Tepat dalam Hitungan Detik
                </h1>
              </MotionReveal>

              <MotionReveal aboveFold delay={0.2}>
                <p className="max-w-prose text-base leading-relaxed text-on-surface-variant sm:text-lg">
                  Ambil foto sampahmu dan biarkan EcoSort AI mengenali kategorinya, memberi panduan
                  pembuangan yang aman, menambah poin kontribusi, serta menunjukkan titik setor
                  terdekat.
                </p>
              </MotionReveal>
            </div>

            <MotionReveal aboveFold delay={0.3}>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span>Mulai Scan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/map" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                  <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span>Lihat Peta Drop Point</span>
                </Link>
              </div>
            </MotionReveal>

            {/* Key Capabilities Strip */}
            <MotionReveal aboveFold delay={0.4}>
              <dl className="mt-2 grid grid-cols-1 gap-6 border-t border-outline-variant pt-6 sm:grid-cols-3">
                {CAPABILITIES.map((item, idx) => (
                  <div
                    key={item.title}
                    className={
                      idx > 0
                        ? 'flex flex-col gap-1 sm:border-l sm:border-outline-variant sm:pl-6'
                        : 'flex flex-col gap-1'
                    }
                  >
                    <dt className="text-base font-semibold text-on-surface">{item.title}</dt>
                    <dd className="text-sm leading-snug text-on-surface-variant">
                      {item.description}
                    </dd>
                  </div>
                ))}
              </dl>
            </MotionReveal>
          </div>

          {/* Hero Visual + Scan Detection Preview */}
          <div className="lg:col-span-5">
            <MotionCard
              aboveFold
              delay={0.08}
              className="overflow-hidden bg-surface-low"
            >
              <Image
                src="/images/hero-recyclables.jpg"
                alt="Komposisi rapi botol kaca bening, kardus kraft terlipat, dan kaleng aluminium bersih di atas permukaan batu terang"
                width={800}
                height={600}
                priority
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="border-t border-outline-variant bg-surface-lowest p-4 sm:p-5">
                <div className="flex flex-col gap-1.5">
                  <header className="flex items-baseline justify-between gap-3">
                    <h2 className="text-base font-semibold text-on-surface">Botol Kaca Bening</h2>
                    <span className="font-mono text-xs font-medium tabular-nums text-primary">
                      98% akurat
                    </span>
                  </header>
                  <p className="text-sm leading-snug text-on-surface-variant">
                    Kategori Kaca — Pisahkan tutup logam, bilas singkat, lalu setor ke titik daur
                    ulang terdekat.
                  </p>
                </div>
              </div>
            </MotionCard>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-t border-outline-variant bg-surface-low">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-10 flex flex-col gap-2">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
              Cara Kerja EcoSort AI
            </h2>
            <p className="text-sm text-on-surface-variant sm:text-base">
              Tiga langkah singkat dari kamera hingga titik daur ulang.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <MotionReveal
                  key={item.step}
                  delay={idx * 0.08}
                  hoverLift
                  className={
                    item.active
                      ? 'flex flex-col gap-2.5 border-t-2 border-primary pt-5'
                      : 'flex flex-col gap-2.5 border-t-2 border-outline-variant pt-5'
                  }
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={
                        item.active
                          ? 'font-mono text-xs font-medium tabular-nums text-primary'
                          : 'font-mono text-xs font-medium tabular-nums text-on-surface-variant'
                      }
                    >
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-on-surface">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-on-surface-variant">
                    {item.description}
                  </p>
                </MotionReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Waste Categories Section */}
      <section className="border-t border-outline-variant bg-surface">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
                Kategori Sampah yang Dikenali
              </h2>
              <p className="text-sm text-on-surface-variant sm:text-base">
                Mendukung enam kelas sampah utama lengkap dengan arahan penanganannya.
              </p>
            </div>

            <Link
              href="/leaderboard"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Peringkat Kontributor</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {WASTE_CATEGORIES.map((category, idx) => {
              const Icon = category.icon;
              return (
                <MotionCard
                  key={category.name}
                  delay={idx * 0.05}
                  className="flex flex-col justify-between gap-4 p-6 hover:bg-surface-low"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={
                          category.isDanger ? 'h-5 w-5 text-error' : 'h-5 w-5 text-primary'
                        }
                        aria-hidden="true"
                      />
                      <h3 className="text-base font-semibold text-on-surface">{category.name}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-on-surface-variant">
                      Contoh: {category.examples}
                    </p>
                  </div>

                  <div className="flex items-start gap-2 border-t border-outline-variant pt-3">
                    {category.isDanger ? (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-error"
                        aria-hidden="true"
                      />
                    ) : (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span className="text-xs font-medium leading-relaxed text-on-surface">
                      {category.hint}
                    </span>
                  </div>
                </MotionCard>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
