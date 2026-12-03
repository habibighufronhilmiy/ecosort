import { MapPin } from 'lucide-react';
import { PREVIEW_SEED_DROP_POINTS } from '@/lib/drop-points';
import { MapExplorer } from '@/features/map/components/MapExplorer';

const COLLECTION_POINT_COUNT = PREVIEW_SEED_DROP_POINTS.filter(
  (point) => point.kind === 'collection_point'
).length;
const REFERENCE_COUNT = PREVIEW_SEED_DROP_POINTS.filter(
  (point) => point.kind === 'reference'
).length;

/** Drop point map page: resident drop-offs plus landfill reference pins. */
export default function MapPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Peta drop point
          </h1>
          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Temukan bank sampah dan TPS 3R terdekat sesuai kategori sampah yang ingin kamu
            setor. TPA dan TPST ditampilkan terpisah sebagai fasilitas referensi, bukan
            lokasi setor warga.
          </p>
        </div>
        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 text-xs font-medium text-on-surface-variant">
          <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {COLLECTION_POINT_COUNT} tempat setor · {REFERENCE_COUNT} referensi
        </p>
      </header>

      <MapExplorer />
    </div>
  );
}