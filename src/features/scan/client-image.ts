export const MAX_IMAGE_DIMENSION = 512;
export const JPEG_QUALITY = 0.85;

/** Compute aspect-ratio-preserving target dimensions bounded by maxDimension. */
export function computeResizedDimensions(
  width: number,
  height: number,
  maxDimension: number = MAX_IMAGE_DIMENSION
): { width: number; height: number } {
  if (width <= 0 || height <= 0 || maxDimension <= 0) {
    return { width: maxDimension, height: maxDimension };
  }

  const longestSide = Math.max(width, height);
  if (longestSide <= maxDimension) {
    return { width: Math.round(width), height: Math.round(height) };
  }

  const scale = maxDimension / longestSide;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function drawSourceToJpegDataUrl(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  maxDimension: number
): string {
  const { width, height } = computeResizedDimensions(sourceWidth, sourceHeight, maxDimension);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D tidak tersedia pada browser ini.');
  }

  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

/** Resize an uploaded image Blob/File to a max-512px JPEG data URL for /api/classify. */
export async function resizeImageToDataUrl(
  blob: Blob,
  maxDimension: number = MAX_IMAGE_DIMENSION
): Promise<string> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadHtmlImage(objectUrl);
    return drawSourceToJpegDataUrl(
      img,
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      maxDimension
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Capture current frame from a live video element into a resized JPEG data URL. */
export function captureVideoFrameToDataUrl(
  video: HTMLVideoElement,
  maxDimension: number = MAX_IMAGE_DIMENSION
): string {
  return drawSourceToJpegDataUrl(video, video.videoWidth, video.videoHeight, maxDimension);
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    image.src = src;
  });
}
