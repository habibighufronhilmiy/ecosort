'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Award, Check, Loader2, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { validateNickname } from '@/lib/nickname';
import { fetchProfile, updateProfileNickname } from '@/features/profile/profile-api';

export const PROFILE_UPDATED_EVENT = 'ecosort:profile-updated';

/** Compact optional nickname editor backed by GET/PATCH /api/profile. */
export function ProfileNicknameCard() {
  const { showToast } = useToast();

  const [nicknameInput, setNicknameInput] = useState('');
  const [savedNickname, setSavedNickname] = useState<string | null>(null);
  const [points, setPoints] = useState(0);
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchProfile()
      .then((result) => {
        if (cancelled) return;
        setSavedNickname(result.profile.nickname);
        setNicknameInput(result.profile.nickname ?? '');
        setPoints(result.profile.points);
        setHasActiveSession(result.hasActiveSession);
      })
      .catch(() => {
        if (cancelled) return;
        setHasActiveSession(false);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const checked = validateNickname(nicknameInput);
    if (!checked.ok) {
      setValidationError(checked.error ?? 'Nickname tidak valid.');
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateProfileNickname(checked.nickname);
      setSavedNickname(updated.nickname);
      setNicknameInput(updated.nickname);
      setHasActiveSession(true);
      window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
      showToast({
        title: 'Nickname tersimpan',
        description: `Namamu di papan peringkat kini "${updated.nickname}".`,
        variant: 'success',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan nickname.';
      setValidationError(message);
      showToast({
        title: 'Gagal menyimpan nickname',
        description: message,
        variant: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-primary">
              <User className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-on-surface">
                Nama Tampilan Peringkat (Opsional)
              </h2>
              <p className="text-xs text-on-surface-variant">
                {savedNickname
                  ? `Saat ini tampil sebagai ${savedNickname}`
                  : 'Tanpa nickname, kamu tetap tampil anonim sebagai Pejuang Hijau.'}
              </p>
            </div>
          </div>

          {hasActiveSession ? (
            <Badge variant="default" className="gap-1 font-mono tabular-nums">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{points} poin</span>
            </Badge>
          ) : null}
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 text-xs text-on-surface-variant">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
            <span>Memuat profil...</span>
          </div>
        ) : !hasActiveSession ? (
          <p className="rounded-xl border border-outline-variant bg-surface-low px-3.5 py-2.5 text-xs text-on-surface-variant">
            Pengaturan nickname aktif otomatis saat perangkat terhubung ke layanan poin EcoSort.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label htmlFor="profile-nickname" className="sr-only">
                Nickname papan peringkat
              </label>
              <Input
                id="profile-nickname"
                type="text"
                value={nicknameInput}
                onChange={(e) => {
                  setNicknameInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                minLength={3}
                maxLength={24}
                placeholder="Tulis nickname (3–24 karakter)..."
                aria-invalid={validationError ? true : undefined}
                aria-describedby="profile-nickname-hint"
                className="flex-1"
              />
              <Button
                type="submit"
                variant="outline"
                size="md"
                disabled={isSaving || nicknameInput.trim().length === 0}
                className="shrink-0"
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                )}
                <span>{isSaving ? 'Menyimpan...' : 'Simpan Nickname'}</span>
              </Button>
            </div>

            {validationError ? (
              <p role="alert" className="text-xs font-medium text-error">
                {validationError}
              </p>
            ) : (
              <p id="profile-nickname-hint" className="text-xs text-on-surface-variant">
                Boleh huruf, angka, spasi, titik, apostrof, atau tanda hubung. Tanpa nama asli
                tidak masalah.
              </p>
            )}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
