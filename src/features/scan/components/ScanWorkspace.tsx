'use client';

import { useCallback, useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  Camera,
  History,
  ImagePlus,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { ResultCard, type ScanResultDisplay } from '@/components/result-card';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MotionReveal } from '@/components/ui/motion-primitives';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import type { WasteClass } from '@/lib/waste-classes';
import { captureVideoFrameToDataUrl, resizeImageToDataUrl } from '@/features/scan/client-image';
import {
  classifyWasteImage,
  correctScanClass,
  ScanApiError,
} from '@/features/scan/scan-api';
import {
  buildCorrectedScanResult,
  buildInitialScanDisplay,
  canCorrectScan,
  formatRemainingScansText,
  isUnrecognizedScan,
  normalizeRemainingScans,
} from '@/features/scan/scan-utils';

interface ActiveScanState {
  scanId: string | null;
  pointsAwarded: number | null;
  corrected: boolean;
  canCorrect: boolean;
  isUnrecognized: boolean;
  localOnly: boolean;
  result: ScanResultDisplay;
}

interface ScanPrivacyConsentProps {
  checkboxId: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (nextChecked: boolean) => void;
}

function ScanPrivacyConsent({
  checkboxId,
  checked,
  disabled,
  onCheckedChange,
}: ScanPrivacyConsentProps) {
  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-low px-4 py-3.5 text-left">
      <div className="flex items-start gap-2.5 text-xs leading-relaxed text-on-surface-variant">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Foto dikirim ke Gemini untuk klasifikasi. Secara bawaan, file foto tidak disimpan{' '}
          <Link
            href="/tentang#metodologi-ai"
            className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
          >
            (info privasi)
          </Link>
          .
        </p>
      </div>

      <label
        htmlFor={checkboxId}
        className={cn(
          'flex items-start gap-2.5 rounded-lg border border-outline-variant/70 bg-surface-lowest px-3 py-2.5 text-xs transition-colors',
          disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:border-primary/40'
        )}
      >
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onCheckedChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-outline-variant accent-primary"
        />
        <span className="space-y-0.5">
          <span className="block font-medium text-on-surface">
            Izinkan foto disimpan untuk evaluasi
          </span>
          <span className="block text-[11px] text-on-surface-variant">
            Opsional. Membantu tim mengevaluasi akurasi klasifikasi.
          </span>
        </span>
      </label>
    </div>
  );
}

function RemainingQuotaBanner({ remainingScans }: { remainingScans: number }) {
  const isExhausted = remainingScans === 0;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs',
        isExhausted
          ? 'border-clay/40 bg-clay/10 text-on-surface'
          : 'border-primary/25 bg-secondary-container/40 text-on-surface'
      )}
    >
      <div className="flex items-center gap-2 font-semibold">
        <Sparkles className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{formatRemainingScansText(remainingScans)}</span>
      </div>
      {isExhausted ? (
        <span className="text-on-surface-variant">
          Batas poin harian tercapai; klasifikasi tetap berjalan tanpa poin.
        </span>
      ) : null}
    </div>
  );
}

/** Interactive waste scan workflow supporting live camera, file upload, AI classification, and correction. */
export function ScanWorkspace() {
  const { showToast } = useToast();
  const consentCheckboxId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [saveImageConsent, setSaveImageConsent] = useState(false);
  const [remainingScans, setRemainingScans] = useState<number | null>(null);

  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanState, setScanState] = useState<ActiveScanState | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleOpenCamera = async () => {
    setErrorMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage('Kamera browser tidak tersedia. Silakan unggah foto dari galeri.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setErrorMessage('Akses kamera ditolak atau tidak ditemukan. Gunakan tombol unggah foto.');
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) {
      setErrorMessage('Kamera belum siap. Tunggu sebentar lalu coba ambil foto lagi.');
      return;
    }

    try {
      const dataUrl = captureVideoFrameToDataUrl(video);
      stopCamera();
      setPreviewDataUrl(dataUrl);
      setScanState(null);
      setErrorMessage(null);
    } catch {
      setErrorMessage('Gagal mengambil gambar dari kamera. Silakan unggah foto.');
    }
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Format file harus berupa gambar (JPG, PNG, atau WebP).');
      return;
    }

    setErrorMessage(null);
    setIsPreparingImage(true);
    try {
      stopCamera();
      const resized = await resizeImageToDataUrl(file);
      setPreviewDataUrl(resized);
      setScanState(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memproses gambar. Pilih foto lain.';
      setErrorMessage(message);
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleClassify = async () => {
    if (!previewDataUrl) return;
    setErrorMessage(null);
    setIsClassifying(true);

    try {
      const classification = await classifyWasteImage(previewDataUrl, {
        saveImage: saveImageConsent,
      });
      const nextRemainingScans = normalizeRemainingScans(classification.remaining_scans);
      if (nextRemainingScans !== null) {
        setRemainingScans(nextRemainingScans);
      }
      const unrecognized = isUnrecognizedScan(classification);
      const correctable = canCorrectScan(classification);
      const localOnly =
        !classification.saved &&
        !unrecognized &&
        !classification.points_limited;

      setScanState({
        scanId: correctable ? (classification.scan_id ?? null) : null,
        pointsAwarded: correctable ? (classification.points_awarded ?? null) : null,
        corrected: false,
        canCorrect: correctable,
        isUnrecognized: unrecognized,
        localOnly,
        result: buildInitialScanDisplay(classification),
      });

      if (unrecognized) {
        showToast({
          title: 'Tidak dapat dikenali',
          description: 'Coba foto ulang dengan objek lebih dekat dan cahaya cukup.',
          variant: 'info',
        });
      } else if (classification.saved) {
        showToast({
          title: 'Klasifikasi berhasil',
          description: `Riwayat tersimpan (+${classification.points_awarded} poin).`,
          variant: 'success',
        });
      } else if (classification.points_limited) {
        showToast({
          title: 'Batas poin harian tercapai',
          description: 'Hasil tetap tampil, tetapi poin tidak ditambahkan hari ini.',
          variant: 'info',
        });
      }
    } catch (err) {
      const message =
        err instanceof ScanApiError
          ? err.message
          : 'Gagal mengklasifikasi. Coba foto ulang.';
      setErrorMessage(message);
      showToast({
        title: 'Gagal mengklasifikasi',
        description: message,
        variant: 'error',
      });
    } finally {
      setIsClassifying(false);
    }
  };

  const handleCorrectClass = async (nextClass: WasteClass) => {
    if (!scanState || !scanState.canCorrect || !scanState.scanId) return;
    setIsCorrecting(true);

    try {
      const res = await correctScanClass(scanState.scanId, nextClass);
      setScanState((prev) =>
        prev
          ? {
              ...prev,
              corrected: res.corrected,
              result: buildCorrectedScanResult(prev.result, nextClass),
            }
          : null
      );
      showToast({
        title: 'Koreksi tersimpan',
        description: 'Panduan pembuangan diperbarui sesuai pilihanmu.',
        variant: 'success',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan koreksi.';
      showToast({
        title: 'Koreksi gagal',
        description: message,
        variant: 'error',
      });
    } finally {
      setIsCorrecting(false);
    }
  };

  const handleReset = () => {
    stopCamera();
    setPreviewDataUrl(null);
    setScanState(null);
    setErrorMessage(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-[540px] flex-col gap-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Pilih file foto sampah"
      />

      {remainingScans !== null ? <RemainingQuotaBanner remainingScans={remainingScans} /> : null}

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-error/40 bg-error-container p-4 text-sm text-on-error-container"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      ) : null}

      {/* Capture / Upload State */}
      {!previewDataUrl ? (
        <MotionReveal aboveFold>
          <Card className="overflow-hidden">
            <CardContent className="space-y-4 p-5 sm:p-6">
              {isCameraOpen ? (
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-xl border border-outline-variant bg-black">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleCapturePhoto}
                      className="flex-1"
                    >
                      <Camera className="h-5 w-5" aria-hidden="true" />
                      <span>Ambil Foto</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={stopCamera}
                      aria-label="Tutup kamera"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    'flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 text-center transition-colors',
                    isDragging
                      ? 'border-primary bg-secondary-container/40'
                      : 'border-outline-variant bg-surface-low/60'
                  )}
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-primary">
                    <ImagePlus className="h-7 w-7" aria-hidden="true" />
                  </span>

                  <div className="space-y-1">
                    <p className="text-base font-semibold text-on-surface">
                      Ambil atau unggah foto sampah
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Foto otomatis dikecilkan ke 512px agar cepat dianalisis AI.
                    </p>
                  </div>

                  <div className="flex w-full flex-col gap-2.5 pt-2 sm:flex-row">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleOpenCamera}
                      disabled={isPreparingImage}
                      className="flex-1"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      <span>Buka Kamera</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isPreparingImage}
                      className="flex-1"
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>{isPreparingImage ? 'Memuat...' : 'Unggah Foto'}</span>
                    </Button>
                  </div>
                </div>
              )}

              <ScanPrivacyConsent
                checkboxId={consentCheckboxId}
                checked={saveImageConsent}
                disabled={isPreparingImage}
                onCheckedChange={setSaveImageConsent}
              />
            </CardContent>
          </Card>
        </MotionReveal>
      ) : (
        <div className="space-y-4">
          <MotionReveal aboveFold>
            <Card className="overflow-hidden">
              <div className="relative bg-surface-low">
                <Image
                  src={previewDataUrl}
                  alt="Pratinjau foto sampah yang akan diklasifikasi"
                  width={512}
                  height={512}
                  unoptimized
                  className="aspect-[4/3] w-full object-cover"
                />
                {isClassifying ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface/90">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
                    <p className="text-sm font-semibold text-on-surface">Mengklasifikasi...</p>
                  </div>
                ) : null}
              </div>

              {!scanState ? (
                <CardContent className="space-y-4 p-4 sm:p-5">
                  <ScanPrivacyConsent
                    checkboxId={consentCheckboxId}
                    checked={saveImageConsent}
                    disabled={isClassifying}
                    onCheckedChange={setSaveImageConsent}
                  />

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={handleClassify}
                      disabled={isClassifying}
                      className="flex-1"
                    >
                      {isClassifying ? (
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-5 w-5" aria-hidden="true" />
                      )}
                      <span>{isClassifying ? 'Mengklasifikasi...' : 'Klasifikasi'}</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={handleReset}
                      disabled={isClassifying}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Ganti Foto</span>
                    </Button>
                  </div>
                </CardContent>
              ) : null}
            </Card>
          </MotionReveal>

          {scanState ? (
            <div className="space-y-4">
              <ResultCard
                result={scanState.result}
                pointsAwarded={scanState.pointsAwarded}
                corrected={scanState.corrected}
                isCorrecting={isCorrecting}
                onCorrectClass={scanState.canCorrect ? handleCorrectClass : undefined}
                onRetakePhoto={handleReset}
              />

              {scanState.localOnly ? (
                <p className="rounded-xl border border-outline-variant bg-surface-low px-4 py-3 text-xs text-on-surface-variant">
                  Hasil ditampilkan langsung di perangkat ini tanpa menyimpan riwayat atau poin ke
                  server.
                </p>
              ) : null}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button variant="primary" size="md" onClick={handleReset} className="flex-1">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>{scanState.isUnrecognized ? 'Foto Ulang' : 'Scan Lagi'}</span>
                </Button>
                <Link
                  href="/history"
                  className={buttonVariants({ variant: 'outline', size: 'md', className: 'flex-1' })}
                >
                  <History className="h-4 w-4" aria-hidden="true" />
                  <span>Lihat Riwayat</span>
                </Link>
                <Link
                  href="/map"
                  className={buttonVariants({ variant: 'outline', size: 'md', className: 'flex-1' })}
                >
                  <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>Drop Point</span>
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
