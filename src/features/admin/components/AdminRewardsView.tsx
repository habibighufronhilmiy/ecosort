'use client';

import { useCallback, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Coins,
  Gift,
  KeyRound,
  Loader2,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { ClientApiError } from '@/lib/api-client';
import {
  createAdminReward,
  fetchAdminRewards,
  updateAdminReward,
  type AdminRewardPayload,
} from '@/features/admin/admin-api';
import type { AdminRewardItem, RewardKind } from '@/features/admin/schemas';

const KIND_LABELS: Record<RewardKind, string> = {
  donation: 'Donasi',
  merchandise: 'Merchandise',
  voucher: 'Voucher',
};

interface RewardForm {
  name: string;
  description: string;
  cost_points: string;
  stock: string;
  kind: RewardKind;
  partner: string;
  active: boolean;
}

const EMPTY_FORM: RewardForm = {
  name: '',
  description: '',
  cost_points: '',
  stock: '',
  kind: 'voucher',
  partner: '',
  active: true,
};

function toForm(item: AdminRewardItem): RewardForm {
  return {
    name: item.name,
    description: item.description ?? '',
    cost_points: String(item.cost_points),
    stock: String(item.stock),
    kind: item.kind,
    partner: item.partner ?? '',
    active: item.active,
  };
}

function formatAdminError(err: unknown, fallback: string): string {
  if (err instanceof ClientApiError && err.status === 401) {
    return 'Token admin belum diisi atau tidak cocok. Periksa kembali x-admin-token.';
  }
  return err instanceof Error ? err.message : fallback;
}

/** Admin view for creating rewards and editing price, stock, and active status. */
export function AdminRewardsView() {
  const { showToast } = useToast();

  const [adminToken, setAdminToken] = useState('');
  const [items, setItems] = useState<AdminRewardItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RewardForm>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.cost_points - b.cost_points),
    [items]
  );

  const loadRewards = useCallback(async () => {
    const trimmed = adminToken.trim();
    if (!trimmed) {
      setErrorMessage('Masukkan x-admin-token terlebih dahulu untuk memuat katalog reward.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      setItems(await fetchAdminRewards(trimmed));
    } catch (err) {
      const message = formatAdminError(err, 'Gagal memuat katalog reward.');
      setErrorMessage(message);
      showToast({ title: 'Gagal memuat data', description: message, variant: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [adminToken, showToast]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!adminToken.trim()) {
      setFormError('Isi token admin lalu muat daftar sebelum menyimpan.');
      return;
    }

    const costPoints = Number(form.cost_points);
    const stock = Number(form.stock);
    if (!form.name.trim()) {
      setFormError('Nama reward wajib diisi.');
      return;
    }
    if (!Number.isInteger(costPoints) || costPoints <= 0) {
      setFormError('Harga poin harus bilangan bulat lebih dari 0.');
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError('Stok harus bilangan bulat 0 atau lebih.');
      return;
    }

    const payload: AdminRewardPayload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      cost_points: costPoints,
      stock,
      kind: form.kind,
      partner: form.partner.trim() || null,
      active: form.active,
    };

    setIsSaving(true);
    setFormError(null);
    try {
      const saved = editingId
        ? await updateAdminReward(editingId, payload, adminToken)
        : await createAdminReward(payload, adminToken);
      setItems((prev) =>
        editingId ? prev.map((item) => (item.id === saved.id ? saved : item)) : [...prev, saved]
      );
      showToast({
        title: editingId ? 'Reward diperbarui' : 'Reward ditambahkan',
        description: `${saved.name} tersimpan.`,
        variant: 'success',
      });
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setFormError(formatAdminError(err, 'Gagal menyimpan reward.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (item: AdminRewardItem) => {
    setBusyId(item.id);
    try {
      const saved = await updateAdminReward(item.id, { active: !item.active }, adminToken);
      setItems((prev) => prev.map((row) => (row.id === saved.id ? saved : row)));
      showToast({
        title: saved.active ? 'Reward diaktifkan' : 'Reward dinonaktifkan',
        description: `${saved.name} ${saved.active ? 'tampil' : 'disembunyikan'} di katalog.`,
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Gagal memperbarui',
        description: formatAdminError(err, 'Gagal mengubah status reward.'),
        variant: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (item: AdminRewardItem) => {
    setEditingId(item.id);
    setForm(toForm(item));
    setFormError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-on-surface">
                Token Admin (Hanya di Memori Sesi)
              </p>
              <p className="text-xs text-on-surface-variant">
                Token tidak disimpan di <code className="font-mono">localStorage</code> dan hilang
                saat tab ditutup.
              </p>
            </div>
          </div>
          <div className="flex w-full items-center gap-2 sm:max-w-md">
            <Input
              type="password"
              autoComplete="off"
              value={adminToken}
              onChange={(e) => setAdminToken(e.target.value)}
              placeholder="Masukkan x-admin-token..."
              aria-label="Token admin"
              className="flex-1"
            />
            <Button variant="outline" size="md" onClick={() => void loadRewards()} disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Muat</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-error/40 bg-error-container p-3.5 text-sm text-on-error-container"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle>{editingId ? 'Edit reward' : 'Tambah reward baru'}</CardTitle>
            <CardDescription>
              Atur nama, harga poin, stok, dan status tampil di katalog.
            </CardDescription>
          </div>
          {editingId ? (
            <Button variant="ghost" size="sm" onClick={cancelEdit}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Batal edit</span>
            </Button>
          ) : null}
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
                <label htmlFor="reward-name" className="text-xs font-semibold text-on-surface">
                  Nama reward
                </label>
                <Input
                  id="reward-name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Voucher UMKM Rp10.000"
                  required
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="reward-description" className="text-xs font-semibold text-on-surface">
                  Deskripsi (opsional)
                </label>
                <Input
                  id="reward-description"
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Ringkasan hadiah yang ditukar"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reward-cost" className="text-xs font-semibold text-on-surface">
                  Harga poin
                </label>
                <Input
                  id="reward-cost"
                  type="number"
                  min={1}
                  step={1}
                  value={form.cost_points}
                  onChange={(e) => setForm((prev) => ({ ...prev, cost_points: e.target.value }))}
                  placeholder="300"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reward-stock" className="text-xs font-semibold text-on-surface">
                  Stok
                </label>
                <Input
                  id="reward-stock"
                  type="number"
                  min={0}
                  step={1}
                  value={form.stock}
                  onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                  placeholder="50"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reward-kind" className="text-xs font-semibold text-on-surface">
                  Jenis
                </label>
                <select
                  id="reward-kind"
                  value={form.kind}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, kind: e.target.value as RewardKind }))
                  }
                  className="flex min-h-11 w-full rounded-xl border border-outline-variant bg-surface-lowest px-3.5 py-2 text-sm text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <option value="voucher">Voucher</option>
                  <option value="merchandise">Merchandise</option>
                  <option value="donation">Donasi</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reward-partner" className="text-xs font-semibold text-on-surface">
                  Mitra (opsional)
                </label>
                <Input
                  id="reward-partner"
                  value={form.partner}
                  onChange={(e) => setForm((prev) => ({ ...prev, partner: e.target.value }))}
                  placeholder="UMKM mitra"
                />
              </div>
            </div>

            <label className="flex min-h-11 items-center gap-2.5 text-sm text-on-surface">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
                className="h-4 w-4 rounded border-outline-variant text-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
              Tampilkan reward di katalog
            </label>

            <div className="flex flex-wrap gap-2.5">
              <Button type="submit" variant="primary" size="md" disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : editingId ? (
                  <Save className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isSaving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Tambah reward'}</span>
              </Button>
              {editingId ? (
                <Button type="button" variant="ghost" size="md" onClick={cancelEdit}>
                  Batal
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <section className="space-y-3" aria-label="Daftar reward">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-on-surface">Daftar reward</h2>
          <span className="text-xs text-on-surface-variant">{sortedItems.length} item</span>
        </div>

        {sortedItems.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-10 text-center">
              <Gift className="h-8 w-8 text-primary" aria-hidden="true" />
              <p className="text-sm text-on-surface-variant">
                Muat daftar dengan token admin untuk melihat reward.
              </p>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {sortedItems.map((item) => (
              <li key={item.id}>
                <Card>
                  <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-on-surface">{item.name}</h3>
                        <Badge variant="neutral">{KIND_LABELS[item.kind]}</Badge>
                        <Badge variant={item.active ? 'default' : 'danger'}>
                          {item.active ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </div>
                      {item.description ? (
                        <p className="text-sm text-on-surface-variant">{item.description}</p>
                      ) : null}
                      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-surface-variant">
                        <span className="inline-flex items-center gap-1.5">
                          <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                          {item.cost_points} poin
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Package className="h-3.5 w-3.5" aria-hidden="true" />
                          Stok {item.stock}
                        </span>
                        {item.partner ? <span>Mitra: {item.partner}</span> : null}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => startEdit(item)}>
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant={item.active ? 'ghost' : 'primary'}
                        size="sm"
                        onClick={() => void handleToggleActive(item)}
                        disabled={busyId === item.id}
                      >
                        {busyId === item.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : null}
                        <span>{item.active ? 'Nonaktifkan' : 'Aktifkan'}</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
