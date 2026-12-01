import { MapExplorer } from '@/features/map/components/MapExplorer';

/** Drop point map page showing verified recycling drop-off locations. */
export default function MapPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="space-y-1.5">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
          OpenStreetMap · Drop Point Daur Ulang
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
          Peta Drop Point
        </h1>
        <p className="max-w-2xl text-sm text-on-surface-variant">
          Temukan bank sampah dan TPS 3R terdekat sesuai kategori sampah yang ingin kamu setor.
        </p>
      </header>

      <MapExplorer />
    </div>
  );
}
