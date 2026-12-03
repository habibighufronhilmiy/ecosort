import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  FileText,
  Leaf,
  MapPin,
  Recycle,
  ScanLine,
  Sparkles,
  Trophy,
  Wine,
  Wrench,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { MotionReveal } from '@/components/ui/motion-primitives';
import { PhoneMockup } from '@/components/layout/phone-mockup';
import { PREVIEW_SEED_DROP_POINTS } from '@/lib/drop-points';

const COLLECTION_POINT_COUNT = PREVIEW_SEED_DROP_POINTS.filter(
  (point) => point.kind === 'collection_point'
).length;

const FIELD_STATS = [
  { value: '6', label: 'kategori sampah' },
  { value: String(COLLECTION_POINT_COUNT), label: 'tempat setor terverifikasi' },
  { value: '10', label: 'poin per scan' },
];

const WORKFLOW = [
  {
    title: 'Foto sampahnya',
    body: 'Gunakan kamera atau unggah foto. Gambar dikecilkan otomatis agar analisis tetap cepat.',
    icon: Camera,
  },
  {
    title: 'Baca hasilnya',
    body: 'AI menyebut jenis sampah, tingkat keyakinan, dan langkah pembuangan yang aman.',
    icon: Sparkles,
  },
  {
    title: 'Setor dan catat',
    body: 'Kumpulkan poin, lihat riwayat, dan temukan titik setor terdekat di peta.',
    icon: MapPin,
  },
];

const CATEGORIES = [
  { name: 'Organik', examples: 'Sisa makanan, daun, kulit buah', hint: 'Kompos atau biopori', icon: Leaf },
  { name: 'Plastik', examples: 'Botol, gelas, kemasan bersih', hint: 'Bilas dan pipihkan', icon: Recycle },
  { name: 'Kertas', examples: 'Kardus, koran, kertas HVS', hint: 'Simpan tetap kering', icon: FileText },
  { name: 'Logam', examples: 'Kaleng, aluminium, tutup besi', hint: 'Kosongkan dan bilas', icon: Wrench },
  { name: 'Kaca', examples: 'Botol kaca, toples, pecahan', hint: 'Kemas aman', icon: Wine },
  { name: 'B3', examples: 'Baterai, lampu, obat kedaluwarsa', hint: 'Jangan campur sampah rumah', icon: AlertTriangle },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      <section className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col gap-7 lg:col-span-7">
            <MotionReveal aboveFold delay={0}>
              <p className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
                <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                Klasifikasi sampah berbasis AI
              </p>
            </MotionReveal>

            <MotionReveal aboveFold delay={0.08}>
              <h1 className="max-w-2xl text-balance font-display text-4xl font-semibold leading-[1.02] tracking-tight text-on-surface sm:text-5xl lg:text-[76px]">
                Kenali sampahnya{' '}
                <span className="text-primary">sebelum membuang.</span>
              </h1>
            </MotionReveal>

            <MotionReveal aboveFold delay={0.16}>
              <p className="max-w-xl text-pretty text-base leading-relaxed text-on-surface-variant sm:text-lg">
                Foto sampah, dapatkan jenis dan panduan pembuangan yang tepat, lalu temukan titik
                setor terdekat. Semua tanpa formulir, tanpa akun.
              </p>
            </MotionReveal>

            <MotionReveal aboveFold delay={0.24}>
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span>Mulai Scan</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/map" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                  <span>Lihat Drop Point</span>
                </Link>
              </div>
            </MotionReveal>

            <MotionReveal aboveFold delay={0.32}>
              <dl className="grid grid-cols-3 gap-4 border-t border-outline-variant pt-6">
                {FIELD_STATS.map((item) => (
                  <div key={item.label} className="flex flex-col gap-0.5">
                    <dt className="font-display text-2xl font-semibold text-primary">{item.value}</dt>
                    <dd className="text-xs leading-snug text-on-surface-variant">{item.label}</dd>
                  </div>
                ))}
              </dl>
            </MotionReveal>
          </div>

          <div className="lg:col-span-5">
            <MotionReveal aboveFold delay={0.12}>
              <div className="phone-float mx-auto flex w-full max-w-[300px] justify-center">
                <PhoneMockup variant="scan" />
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>


      <section className="border-y border-outline-variant bg-surface-low">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-9 max-w-2xl">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
              Tiga langkah, tanpa ribet.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Dari kamera ke titik setor, semuanya dalam satu alur.
            </p>
          </div>

          <ol className="space-y-5">
            {WORKFLOW.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="flex gap-3 border-t border-outline-variant pt-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-lg font-semibold text-on-surface">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-on-surface-variant">{item.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>


      <section className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
              Enam kategori yang paling sering ada di rumah.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Setiap kategori punya panduan singkat. Kalau hasil AI kurang tepat, kamu bisa
              mengoreksinya dan membantu evaluasi model.
            </p>
            <Link
              href="/artikel"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Baca panduan lengkap
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2 lg:col-span-7">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.name} className="flex gap-3 border-t border-outline-variant py-4 transition-colors hover:bg-surface-low/60">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-low text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface">{item.name}</p>
                    <p className="text-xs leading-relaxed text-on-surface-variant">{item.examples}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-primary">{item.hint}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
              Titik setor terverifikasi di Indramayu.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-on-surface-variant sm:text-base">
              Peta memuat {COLLECTION_POINT_COUNT} tempat setor yang bisa menerima sampah warga,
              plus titik TPA/TPST nasional sebagai referensi. Data lokasi dikurasi dari sumber
              resmi dan dipetakan ulang agar tidak menyesatkan.
            </p>
            <Link
              href="/map"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Buka peta drop point
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-1 lg:col-span-7">
            {PREVIEW_SEED_DROP_POINTS.filter(
              (point) => point.kind === 'collection_point'
            )
              .slice(0, 3)
              .map((point) => (
                <li key={point.id} className="flex gap-3 border-t border-outline-variant py-4 transition-colors hover:bg-surface-low/60">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-low text-primary">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface">{point.name}</p>
                    <p className="text-xs leading-relaxed text-on-surface-variant">
                      {point.address}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-primary">
                      {point.accepted_types.join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-outline-variant bg-primary px-6 py-10 text-on-primary sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-xl">
            <h2 className="text-balance font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Mulai dari satu foto hari ini.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-on-primary-container sm:text-base">
              Tidak perlu daftar. Scan, baca panduan, lalu setor ke titik terdekat.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
            <Link
              href="/scan"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-eco-accent px-6 text-base font-semibold text-primary transition-colors hover:bg-eco-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              <Camera className="h-5 w-5" aria-hidden="true" />
              <span>Scan Sekarang</span>
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-on-primary/25 px-6 text-sm font-semibold text-on-primary transition-colors hover:bg-on-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Peringkat</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}