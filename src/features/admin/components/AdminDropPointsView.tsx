'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  KeyRound,
  Loader2,
  LocateFixed,
  MapPin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MotionCard } from '@/components/ui/motion-primitives';
import { useToast } from '@/components/ui/toast';
import { ClientApiError } from '@/lib/api-client';
import { cn } from '@/lib/cn';
import type { DropPoint } from '@/lib/drop-points';
import {
  getWasteClassMeta,
  WASTE_CLASS_META,
  WASTE_CLASS_VALUES,
  type WasteClass,
} from '@/lib/waste-classes';
import {
  createAdminDropPoint,
  deleteAdminDropPoint,
  fetchAdminDropPoints,
  updateAdminDropPoint,
} from '@/features/admin/admin-api';
import { DropPointFormSchema } from '@/features/admin/schemas';

interface FormValues {
  name: string;
  lat: string;
  lng: string;
  address: string;
  accepted_types: WasteClass[];
}

const EMPTY_FORM: FormValues = {
  name: '',
  lat: '',
  lng: '',
  address: '',
  accepted_types: ['plastic', 'paper'],
};

function toWasteClasses(types: string[]): WasteClass[] {
  const valid = types.filter((item): item is WasteClass =>
    (WASTE_CLASS_VALUES as readonly string[]).includes(item)
  );
  return valid.length > 0 ? valid : ['plastic'];
}

function formatAdminError(err: unknown, fallback: string): string {
  if (err instanceof ClientApiError && err.status === 401) {
    return 'Akses admin ditolak (401). Pastikan Token Admin sesuai dengan ADMIN_TOKEN di server.';
  }
  return err instanceof Error ? err.message : fallback;
}

/** Admin CRUD workspace for managing EcoSort recycling drop points. */
export function AdminDropPointsView() {
  const { showToast } = useToast();

  const [items, setItems] = useState<DropPoint[]>([]);
  const [isPreviewFallback, setIsPreviewFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [adminToken, setAdminToken] = useState('');
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchAdminDropPoints()
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setIsPreviewFallback(result.isPreviewFallback);
        setErrorMessage(null);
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

  const reloadList = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadNonce((n) => n + 1);
  }, []);

  const toggleAcceptedType = (type: WasteClass) => {
    setForm((prev) => {
      const exists = prev.accepted_types.includes(type);
      const next = exists
        ? prev.accepted_types.filter((item) => item !== type)
        : [...prev.accepted_types, type];
      return { ...prev, accepted_types: next };
    });
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      showToast({
        title: 'Geolokasi tidak tersedia',
        description: 'Isi koordinat latitude dan longitude secara manual.',
        variant: 'error',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        }));
      },
      () => {
        showToast({
          title: 'Gagal membaca lokasi',
          description: 'Pastikan izin lokasi browser diaktifkan.',
          variant: 'error',
        });
      }
    );
  };

  const handleStartEdit = (point: DropPoint) => {
    setEditingId(point.id);
    setFormError(null);
    setForm({
      name: point.name,
      lat: String(point.lat),
      lng: String(point.lng),
      address: point.address ?? '',
      accepted_types: toWasteClasses(point.accepted_types),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormError(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const parsed = DropPointFormSchema.safeParse({
      name: form.name,
      lat: form.lat,
      lng: form.lng,
      address: form.address,
      accepted_types: form.accepted_types,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Periksa kembali data drop point.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isPreviewFallback) {
        if (editingId) {
          setItems((prev) =>
            prev.map((item) =>
              item.id === editingId
                ? {
                    ...item,
                    ...parsed.data,
                    address: parsed.data.address ?? null,
                  }
                : item
            )
          );
          showToast({
            title: 'Drop point diperbarui (pratinjau)',
            description: 'Supabase lokal belum aktif; perubahan bersifat sementara.',
            variant: 'info',
          });
        } else {
          const newItem: DropPoint = {
            id: `preview-${Date.now()}`,
            name: parsed.data.name,
            lat: parsed.data.lat,
            lng: parsed.data.lng,
            kind: 'collection_point',
            accepted_types: parsed.data.accepted_types,
            address: parsed.data.address ?? null,
            verified: true,
          };
          setItems((prev) => [newItem, ...prev]);
          showToast({
            title: 'Drop point ditambahkan (pratinjau)',
            description: 'Supabase lokal belum aktif; data tersimpan sementara.',
            variant: 'info',
          });
        }
        handleCancelEdit();
        return;
      }

      if (editingId) {
        await updateAdminDropPoint(editingId, parsed.data, adminToken);
        showToast({ title: 'Drop point diperbarui', variant: 'success' });
      } else {
        await createAdminDropPoint(parsed.data, adminToken);
        showToast({ title: 'Drop point ditambahkan', variant: 'success' });
      }

      handleCancelEdit();
      reloadList();
    } catch (err) {
      const message = formatAdminError(err, 'Gagal menyimpan drop point.');
      setFormError(message);
      showToast({ title: 'Operasi gagal', description: message, variant: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleVerified = async (point: DropPoint) => {
    setBusyId(point.id);
    try {
      if (isPreviewFallback) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === point.id ? { ...item, verified: !item.verified } : item
          )
        );
        return;
      }

      await updateAdminDropPoint(point.id, { verified: !point.verified }, adminToken);
      setItems((prev) =>
        prev.map((item) =>
          item.id === point.id ? { ...item, verified: !item.verified } : item
        )
      );
      showToast({
        title: !point.verified ? 'Drop point terverifikasi' : 'Verifikasi dibatalkan',
        variant: 'success',
      });
    } catch (err) {
      const message = formatAdminError(err, 'Gagal mengubah status verifikasi.');
      showToast({ title: 'Gagal memperbarui', description: message, variant: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      if (isPreviewFallback) {
        setItems((prev) => prev.filter((item) => item.id !== id));
        setConfirmDeleteId(null);
        return;
      }

      await deleteAdminDropPoint(id, adminToken);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
      if (editingId === id) {
        handleCancelEdit();
      }
      showToast({ title: 'Drop point dihapus', variant: 'success' });
    } catch (err) {
      const message = formatAdminError(err, 'Gagal menghapus drop point.');
      showToast({ title: 'Gagal menghapus', description: message, variant: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {isPreviewFallback ? (
        <p className="rounded-xl border border-outline-variant bg-surface-low px-4 py-3 text-xs text-on-surface-variant">
          Mode pratinjau lokal: Supabase belum dikonfigurasi, perubahan CRUD hanya tersimpan di
          memori browser sementara.
        </p>
      ) : null}

      {/* Optional Admin Token Bar (in-memory only, never persisted to localStorage) */}
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-on-surface">
                Token Admin (Hanya di Memori Sesi)
              </p>
              <p className="text-xs text-on-surface-variant">
                Wajib diisi saat <code className="font-mono">ADMIN_TOKEN</code> aktif di Vercel.
                Token tidak disimpan di <code className="font-mono">localStorage</code> dan hilang
                saat tab ditutup.
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 sm:max-w-xs">
            <Input
              type="password"
              autoComplete="off"
              value={adminToken}
              onChange={(e) => setAdminToken(e.target.value)}
              placeholder="Masukkan x-admin-token..."
              aria-label="Token admin"
              className="flex-1"
            />
            {adminToken.length > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => setAdminToken('')}>
                Bersihkan
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Form */}
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? 'Edit Drop Point' : 'Tambah Drop Point Baru'}</CardTitle>
          <CardDescription>
            Lengkapi nama lokasi, koordinat peta, dan jenis sampah yang diterima.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-error/40 bg-error-container p-3.5 text-sm text-on-error-container"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="dp-name" className="text-xs font-semibold text-on-surface">
                  Nama Lokasi / Bank Sampah
                </label>
                <Input
                  id="dp-name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Bank Sampah Sejahtera"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="dp-lat" className="text-xs font-semibold text-on-surface">
                  Latitude
                </label>
                <Input
                  id="dp-lat"
                  type="number"
                  step="any"
                  value={form.lat}
                  onChange={(e) => setForm((p) => ({ ...p, lat: e.target.value }))}
                  placeholder="-6.3264"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="dp-lng" className="text-xs font-semibold text-on-surface">
                  Longitude
                </label>
                <Input
                  id="dp-lng"
                  type="number"
                  step="any"
                  value={form.lng}
                  onChange={(e) => setForm((p) => ({ ...p, lng: e.target.value }))}
                  placeholder="108.3249"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="dp-address" className="text-xs font-semibold text-on-surface">
                    Alamat Lokasi (Opsional)
                  </label>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-primary hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Isi Koordinat Lokasi Saya</span>
                  </button>
                </div>
                <Input
                  id="dp-address"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Jl. Raya Indramayu No. 10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-on-surface">Jenis Sampah Diterima</p>
              <div className="flex flex-wrap gap-2">
                {WASTE_CLASS_VALUES.map((type) => {
                  const meta = WASTE_CLASS_META[type];
                  const selected = form.accepted_types.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => toggleAcceptedType(type)}
                      aria-pressed={selected}
                      className={cn(
                        'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                        selected
                          ? 'border-primary bg-secondary-container text-primary'
                          : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
                      )}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              {editingId ? (
                <Button type="button" variant="ghost" size="md" onClick={handleCancelEdit}>
                  Batal Edit
                </Button>
              ) : null}
              <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {isSubmitting
                    ? 'Menyimpan...'
                    : editingId
                      ? 'Simpan Perubahan'
                      : 'Tambah Drop Point'}
                </span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Existing Drop Points List */}
      <section aria-labelledby="daftar-dp-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="daftar-dp-heading" className="text-base font-semibold text-on-surface">
            Daftar Drop Point ({items.length})
          </h2>
          <Button variant="ghost" size="sm" onClick={reloadList} disabled={isLoading}>
            <RefreshCw className={cn('h-4 w-4', isLoading && 'animate-spin')} aria-hidden="true" />
            <span>Muat Ulang</span>
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-lowest py-12 text-sm text-on-surface-variant">
            <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            <span>Memuat data drop point...</span>
          </div>
        ) : errorMessage ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
              <p className="text-sm font-semibold text-on-surface">{errorMessage}</p>
              <Button variant="outline" size="sm" onClick={reloadList}>
                Coba Lagi
              </Button>
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-on-surface-variant">
              Belum ada data drop point. Tambahkan lokasi pertama melalui formulir di atas.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {items.map((point, idx) => {
              const isBusy = busyId === point.id;
              const isConfirmingDelete = confirmDeleteId === point.id;
              return (
                <MotionCard
                  key={point.id}
                  aboveFold={idx < 4}
                  delay={Math.min(idx * 0.04, 0.2)}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-on-surface">{point.name}</h3>
                      {point.kind === 'reference' ? (
                        <Badge variant="warning" className="gap-1">
                          <span>Fasilitas referensi</span>
                        </Badge>
                      ) : null}
                      {point.verified ? (
                        <Badge variant="default" className="gap-1">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Terverifikasi</span>
                        </Badge>
                      ) : (
                        <Badge variant="warning">Belum Verifikasi</Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-surface-variant">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>{point.address || 'Alamat belum diisi'}</span>
                      </span>
                      <span className="font-mono tabular-nums">
                        {point.lat.toFixed(4)}, {point.lng.toFixed(4)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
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
                          Tanpa kategori: titik referensi, bukan lokasi setor.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void handleToggleVerified(point)}
                      disabled={isBusy}
                    >
                      <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{point.verified ? 'Batalkan Verifikasi' : 'Verifikasi'}</span>
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStartEdit(point)}
                      disabled={isBusy}
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => void handleDelete(point.id)}
                          disabled={isBusy}
                        >
                          <span>{isBusy ? 'Menghapus...' : 'Ya, Hapus'}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isBusy}
                        >
                          Batal
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(point.id)}
                        disabled={isBusy}
                        className="text-error hover:bg-error-container/50 hover:text-on-error-container"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Hapus</span>
                      </Button>
                    )}
                  </div>
                </MotionCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
