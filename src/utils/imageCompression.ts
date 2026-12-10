export interface ScaledDimensions {
  width: number;
  height: number;
}

const SUPPORTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const SUPPORTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export function isSupportedImageFile(file: { type?: string; name?: string }): boolean {
  const mime = (file.type ?? '').toLowerCase();
  if (SUPPORTED_MIME_TYPES.has(mime)) return true;
  if (!mime && file.name && SUPPORTED_EXTENSIONS.test(file.name)) return true;
  return false;
}

export function calculateScaledDimensions(
  originalWidth: number,
  originalHeight: number,
  maxWidth = 600
): ScaledDimensions {
  if (originalWidth <= 0 || originalHeight <= 0 || maxWidth <= 0) {
    return { width: Math.max(1, maxWidth), height: Math.max(1, maxWidth) };
  }
  if (originalWidth <= maxWidth) {
    return {
      width: Math.round(originalWidth),
      height: Math.round(originalHeight),
    };
  }
  const ratio = maxWidth / originalWidth;
  return {
    width: Math.round(maxWidth),
    height: Math.max(1, Math.round(originalHeight * ratio)),
  };
}

export function estimateDataUrlSizeKB(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const base64 = dataUrl.slice(commaIdx + 1);
  const bytes = Math.floor((base64.length * 3) / 4);
  return Math.max(1, Math.round(bytes / 1024));
}

export async function compressImageToDataUrl(
  file: File,
  options: { maxWidth?: number; quality?: number } = {}
): Promise<string> {
  const maxWidth = options.maxWidth ?? 600;
  const quality = options.quality ?? 0.75;

  if (!isSupportedImageFile(file)) {
    throw new Error('Format gambar harus JPG, PNG, atau WEBP.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const imageEl = new Image();
    imageEl.onload = () => resolve(imageEl);
    imageEl.onerror = () => reject(new Error('File gambar tidak dapat dimuat.'));
    imageEl.src = rawDataUrl;
  });

  const target = calculateScaledDimensions(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    maxWidth
  );

  const canvas = document.createElement('canvas');
  canvas.width = target.width;
  canvas.height = target.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D tidak tersedia di browser.');
  }

  // Dark studio background so transparent PNG/WEBP exports cleanly as JPEG
  ctx.fillStyle = '#111419';
  ctx.fillRect(0, 0, target.width, target.height);
  ctx.drawImage(img, 0, 0, target.width, target.height);

  return canvas.toDataURL('image/jpeg', quality);
}
