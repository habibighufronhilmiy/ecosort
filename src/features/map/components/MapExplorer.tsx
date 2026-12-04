'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MotionCard } from '@/components/ui/motion-primitives';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { formatDistance, type Coordinates } from '@/lib/geo';
import { getWasteClassMeta, WASTE_CLASS_META, WASTE_CLASS_VALUES } from '@/lib/waste-classes';
import { fetchDropPoints } from '@/features/map/map-api';
import { filterAndSortDropPoints } from '@/features/map/map-utils';
import type { DropPoint, DropPointKind } from '@/features/map/types';

const SCOPES: { value: DropPointKind; label: string; hint: string }[] = [
  {
    value: 'collection_point',
    label: 'Tempat setor',
    hint: 'Bank sampah dan TPS 3R tempat warga bisa menyerahkan sampah terpilah.',
  },
  {
    value: 'reference',
    label: 'Fasilitas referensi',
    hint: 'TPA/TPST pengolahan sampah. Pin ini untuk konteks, bukan lokasi setor warga.',
  },
];

const DropPointMap = dynamic(() => import('@/features/map/components/DropPointMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[340px] w-full items-center justify-center rounded-xl border border-outline-variant bg-surface-low sm:h-[420px] lg:h-[540px]">
      <div className="flex items-center gap-2 text-sm text-on-surface-variant">
        <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
        <span>Memuat peta...</span>
      </div>
    </div>
  ),
});

/** Interactive drop point explorer combining Leaflet map, filters, and nearest-point geolocation. */
export function MapExplorer() {
  const { showToast } = useToast();

  const [points, setPoints] = useState<DropPoint[]>([]);
  const [isPreviewFallback, setIsPreviewFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [wasteType, setWasteType] = useState<string>('all');
  const [scope, setScope] = useState<DropPointKind>('collection_point');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [query, setQuery] = useState<string>('');
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchDropPoints()
      .then((result) => {
        if (cancelled) return;
        setPoints(result.items);
        setIsPreviewFallback(result.isPreviewFallback);
        setErrorMessage(null);
        setSelectedId((prev) => prev ?? result.items[0]?.id ?? null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Gagal memuat daftar drop point.';
        setErrorMessage(message);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadNonce]);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadNonce((n) => n + 1);
  }, []);

  const filteredPoints = useMemo(
    () =>
      filterAndSortDropPoints(points, {
        wasteType,
        query,
        userLocation,
        onlyVerified,
        kinds: [scope],
      }),
    [points, wasteType, query, userLocation, onlyVerified, scope]
  );

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      showToast({
        title: 'Geolokasi tidak didukung',
        description: 'Browser ini tidak mendukung deteksi lokasi.',
        variant: 'error',
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserLocation(coords);
        setIsLocating(false);
        const sorted = filterAndSortDropPoints(points, {
          wasteType,
          query,
          userLocation: coords,
          onlyVerified,
          kinds: [scope],
        });
        if (sorted[0]) {
          setSelectedId(sorted[0].id);
          showToast({
            title: 'Drop point terdekat ditemukan',
            description: `${sorted[0].name} (${formatDistance(sorted[0].distanceKm ?? 0)})`,
            variant: 'success',
          });
        }
      },
      () => {
        setIsLocating(false);
        showToast({
          title: 'Izin lokasi ditolak',
          description: 'Aktifkan akses lokasi untuk mengurutkan titik terdekat.',
          variant: 'error',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest py-16 text-center shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-on-surface-variant">Memuat titik drop point...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-on-error-container">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-semibold text-on-surface">Gagal memuat peta drop point</p>
            <p className="text-sm text-on-surface-variant">{errorMessage}</p>
          </div>
          <Button variant="outline" size="md" onClick={handleRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {isPreviewFallback ? (
        <p className="rounded-xl border border-outline-variant bg-surface-low px-4 py-3 text-xs text-on-surface-variant">
          Menampilkan daftar titik setor utama yang tersimpan di aplikasi.
        </p>
      ) : null}

      {/* Search & Nearest Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama lokasi atau alamat..."
            aria-label="Cari drop point"
            className="pl-10"
          />
        </div>

        <Button
          variant={onlyVerified ? 'primary' : 'outline'}
          size="md"
          onClick={() => setOnlyVerified((prev) => !prev)}
          aria-pressed={onlyVerified}
          className="shrink-0"
        >
          <ShieldCheck
            className={cn('h-4 w-4', onlyVerified ? 'text-on-primary' : 'text-primary')}
            aria-hidden="true"
          />
          <span>Hanya Terverifikasi</span>
        </Button>

        <Button
          variant="outline"
          size="md"
          onClick={handleFindNearest}
          disabled={isLocating}
          className="shrink-0"
        >
          {isLocating ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="h-4 w-4 text-primary" aria-hidden="true" />
          )}
          <span>{isLocating ? 'Mencari...' : 'Drop Point Terdekat'}</span>
        </Button>
      </div>

      {/* Scope: drop-off points vs landfill reference pins */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Jenis lokasi">
          {SCOPES.map((item) => {
            const isActive = scope === item.value;
            const count = points.filter((point) => point.kind === item.value).length;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setScope(item.value);
                  setSelectedId(null);
                }}
                aria-pressed={isActive}
                className={cn(
                  'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                  isActive
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
                )}
              >
                {item.label} ({count})
              </button>
            );
          })}
        </div>
        <p className="text-xs text-on-surface-variant">
          {SCOPES.find((item) => item.value === scope)?.hint}
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter jenis sampah">
        <button
          type="button"
          onClick={() => setWasteType('all')}
          className={cn(
            'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            wasteType === 'all'
              ? 'border-primary bg-primary text-on-primary'
              : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
          )}
        >
          Semua ({filteredPoints.length})
        </button>
        {WASTE_CLASS_VALUES.map((value) => {
          const meta = WASTE_CLASS_META[value];
          const isActive = wasteType === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setWasteType(value)}
              className={cn(
                'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'border-primary bg-secondary-container text-primary'
                  : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
              )}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* Map + Drop Point List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <DropPointMap
            points={filteredPoints}
            selectedId={selectedId}
            userLocation={userLocation}
            onSelectPoint={setSelectedId}
          />
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-on-surface">
              Daftar Lokasi ({filteredPoints.length})
            </h2>
            {userLocation ? (
              <span className="font-mono text-xs text-primary">Diurutkan terdekat</span>
            ) : null}
          </div>

          {filteredPoints.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-on-surface-variant">
                Tidak ada drop point yang cocok dengan filter atau pencarianmu.
              </CardContent>
            </Card>
          ) : (
            <div className="flex max-h-[500px] flex-col gap-3 overflow-y-auto pr-1">
              {filteredPoints.map((point, idx) => {
                const isSelected = point.id === selectedId;
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lng}`;

                return (
                  <MotionCard
                    key={point.id}
                    delay={Math.min(idx * 0.04, 0.2)}
                    aboveFold={idx < 4}
                    className={cn(
                      'p-4 transition-colors',
                      isSelected
                        ? 'border-primary bg-secondary-container/25'
                        : 'hover:bg-surface-low'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(point.id)}
                      aria-pressed={isSelected}
                      className="w-full cursor-pointer rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-on-surface">{point.name}</h3>
                            {point.verified ? (
                              <Badge variant="default" className="gap-1">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                <span>Terverifikasi</span>
                              </Badge>
                            ) : (
                              <Badge variant="warning" className="gap-1">
                                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                <span>Belum terverifikasi</span>
                              </Badge>
                            )}
                          </div>

                          <p className="flex items-start gap-1.5 text-xs text-on-surface-variant">
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                            <span>{point.address || `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`}</span>
                          </p>
                        </div>

                        {point.distanceKm !== null ? (
                          <Badge variant="info" className="shrink-0 font-mono tabular-nums">
                            {formatDistance(point.distanceKm)}
                          </Badge>
                        ) : null}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {point.accepted_types.length > 0 ? (
                          point.accepted_types.map((type) => {
                            const meta = getWasteClassMeta(type);
                            return (
                              <Badge key={type} variant={meta.badgeVariant}>
                                {meta.label}
                              </Badge>
                            );
                          })
                        ) : (
                          <span className="text-xs text-on-surface-variant">
                            Titik referensi, bukan lokasi setor warga.
                          </span>
                        )}
                      </div>
                    </button>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-outline-variant pt-3">
                      <span className="text-xs font-medium text-on-surface-variant">
                        {isSelected ? 'Pin aktif di peta' : 'Klik kartu untuk sorot di peta'}
                      </span>

                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                          variant: 'ghost',
                          size: 'sm',
                          className: 'min-h-9 px-2.5 text-xs text-primary',
                        })}
                      >
                        <span>Rute</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </MotionCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
