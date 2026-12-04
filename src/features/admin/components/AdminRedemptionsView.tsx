'use client';

import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Gift,
  KeyRound,
  Loader2,
  RefreshCw,
  Search,
  XCircle,
} from 'lucide-react';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MotionCard } from '@/components/ui/motion-primitives';
import { useToast } from '@/components/ui/toast';
import { ClientApiError } from '@/lib/api-client';
import { cn } from '@/lib/cn';
import {
  fetchAdminRedemptions,
  updateAdminRedemptionStatus,
} from '@/features/admin/admin-api';
import type { AdminRedemptionItem, AdminRedemptionStatus } from '@/features/admin/schemas';

const STATUS_FILTERS: { value: 'all' | AdminRedemptionStatus; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'fulfilled', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

const STATUS_BADGES: Record<AdminRedemptionStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'Menunggu Verifikasi', variant: 'warning' },
  fulfilled: { label: 'Selesai', variant: 'default' },
  cancelled: { label: 'Dibatalkan', variant: 'danger' },
};

function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatAdminError(err: unknown, fallback: string): string {
  if (err instanceof ClientApiError && err.status === 401) {
    return 'Token admin belum diisi atau tidak cocok. Periksa kembali x-admin-token.';
  }
  return err instanceof Error ? err.message : fallback;
}

/** Admin view for inspecting reward redemption codes and updating fulfillment status. */
export function AdminRedemptionsView() {
  const { showToast } = useToast();

  const [adminToken, setAdminToken] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);
  const [items, setItems] = useState<AdminRedemptionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | AdminRedemptionStatus>('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const loadRedemptions = useCallback(
    async (token: string) => {
      const trimmed = token.trim();
      if (!trimmed) {
        setErrorMessage('Masukkan x-admin-token terlebih dahulu untuk memuat daftar penukaran.');
        return;
      }

      setIsLoading(true);
      setErrorMessage(null);
      try {
        const list = await fetchAdminRedemptions(trimmed);
        setItems(list);
        setHasLoaded(true);
      } catch (err) {
        const message = formatAdminError(err, 'Gagal memuat daftar penukaran poin.');
        setErrorMessage(message);
        showToast({ title: 'Gagal memuat data', description: message, variant: 'error' });
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  const handleLoadSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadRedemptions(adminToken);
  };

  const handleUpdateStatus = async (
    item: AdminRedemptionItem,
    nextStatus: Exclude<AdminRedemptionStatus, 'pending'>
  ) => {
    setBusyId(item.id);
    try {
      const updated = await updateAdminRedemptionStatus(item.id, nextStatus, adminToken);
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: updated.status } : row))
      );
      setConfirmCancelId(null);
      showToast({
        title: nextStatus === 'fulfilled' ? 'Penukaran ditandai selesai' : 'Penukaran dibatalkan',
        description: `Kode ${item.code} diperbarui.`,
        variant: 'success',
      });
    } catch (err) {
      const message = formatAdminError(err, 'Gagal memperbarui status penukaran.');
      showToast({ title: 'Gagal memperbarui', description: message, variant: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!normalizedQuery) return true;
      const codeMatch = item.code.toLowerCase().includes(normalizedQuery);
      const rewardMatch = (item.rewards?.name ?? '').toLowerCase().includes(normalizedQuery);
      const nicknameMatch = (item.profiles?.nickname ?? '').toLowerCase().includes(normalizedQuery);
      return codeMatch || rewardMatch || nicknameMatch;
    });
  }, [items, statusFilter, query]);

  const counts = useMemo(
    () => ({
      all: items.length,
      pending: items.filter((i) => i.status === 'pending').length,
      fulfilled: items.filter((i) => i.status === 'fulfilled').length,
      cancelled: items.filter((i) => i.status === 'cancelled').length,
    }),
    [items]
  );

  return (
    <div className="space-y-6">
      {/* In-memory Admin Token Form (never persisted to localStorage) */}
      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={handleLoadSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-on-surface">
                  Token Admin (Hanya di Memori Sesi)
                </p>
                <p className="text-xs text-on-surface-variant">
                  Token hanya dipakai untuk sesi tab ini dan tidak disimpan di{' '}
                  <code className="font-mono">localStorage</code>.
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:min-w-[340px]">
              <Input
                type="password"
                autoComplete="off"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                placeholder="Masukkan x-admin-token..."
                aria-label="Token admin"
                className="flex-1"
              />
              <Button type="submit" variant="primary" size="sm" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{hasLoaded ? 'Muat Ulang' : 'Muat Data'}</span>
              </Button>
              {adminToken.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setAdminToken('');
                    setItems([]);
                    setHasLoaded(false);
                    setErrorMessage(null);
                  }}
                >
                  Bersihkan
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-error/40 bg-error-container p-4 text-sm text-on-error-container"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      ) : null}

      {!hasLoaded && !isLoading ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Gift className="h-8 w-8 text-primary" aria-hidden="true" />
            <div className="max-w-md space-y-1">
              <p className="text-base font-semibold text-on-surface">
                Masukkan token admin untuk melihat daftar redeem
              </p>
              <p className="text-sm text-on-surface-variant">
                Setelah token diverifikasi, kamu bisa mencocokkan kode redeem warga dan menandai
                penukaran selesai atau dibatalkan.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {hasLoaded ? (
        <div className="space-y-4">
          {/* Search & Status Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status">
              {STATUS_FILTERS.map((tab) => {
                const isActive = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    aria-pressed={isActive}
                    className={cn(
                      'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                      isActive
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
                    )}
                  >
                    {tab.label} ({counts[tab.value]})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-outline"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kode, hadiah, nickname..."
                aria-label="Cari kode redeem"
                className="pl-10"
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-on-surface-variant">
                Tidak ada penukaran yang cocok dengan filter atau pencarian.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredItems.map((item, idx) => {
                const statusMeta = STATUS_BADGES[item.status];
                const isBusy = busyId === item.id;
                const isConfirmingCancel = confirmCancelId === item.id;
                const displayUser =
                  item.profiles?.nickname?.trim() ||
                  `Anonim #${item.user_id.slice(0, 6).toUpperCase()}`;

                return (
                  <MotionCard
                    key={item.id}
                    aboveFold={idx < 5}
                    delay={Math.min(idx * 0.03, 0.2)}
                    className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-sm font-bold tracking-wider text-on-surface">
                          {item.code}
                        </span>
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                        <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                          {item.cost_points} poin
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <h2 className="text-base font-semibold text-on-surface">
                          {item.rewards?.name ?? 'Hadiah EcoSort'}
                        </h2>
                        <p className="text-xs text-on-surface-variant">
                          Pengguna: <span className="font-medium text-on-surface">{displayUser}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <time dateTime={item.created_at}>{formatDateTime(item.created_at)}</time>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                      {item.status !== 'fulfilled' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => void handleUpdateStatus(item, 'fulfilled')}
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>{isBusy ? 'Menyimpan...' : 'Tandai Selesai'}</span>
                        </Button>
                      ) : null}

                      {item.status !== 'cancelled' ? (
                        isConfirmingCancel ? (
                          <div className="flex items-center gap-1.5">
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => void handleUpdateStatus(item, 'cancelled')}
                            >
                              <span>{isBusy ? 'Memproses...' : 'Ya, Batalkan'}</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => setConfirmCancelId(null)}
                            >
                              Batal
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setConfirmCancelId(item.id)}
                          >
                            <XCircle className="h-4 w-4 text-error" aria-hidden="true" />
                            <span>Batalkan</span>
                          </Button>
                        )
                      ) : null}
                    </div>
                  </MotionCard>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
