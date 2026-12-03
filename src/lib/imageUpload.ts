const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_SOURCE_BYTES = 6 * 1024 * 1024;
const IMAGE_DATA_URL = /^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/=\r\n]+$/;

export function normalizeImageUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return '';
  if (IMAGE_DATA_URL.test(value)) return value;
  if (value.startsWith('/') && !value.startsWith('//')) return value;

  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return null;
  }

  return null;
}

export async function fileToJpegDataUrl(
  file: File,
  width: number,
  height: number,
  quality: number,
): Promise<string> {
  if (!ACCEPTED_TYPES.has(file.type)) throw new Error('UNSUPPORTED_TYPE');
  if (file.size > MAX_SOURCE_BYTES) throw new Error('TOO_LARGE');

  const objectUrl = URL.createObjectURL(file);
  const image = new Image();

  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('DECODE_FAILED'));
      image.src = objectUrl;
    });

    if (!image.naturalWidth || !image.naturalHeight) throw new Error('DECODE_FAILED');

    const targetRatio = width / height;
    const sourceRatio = image.naturalWidth / image.naturalHeight;
    const sourceWidth =
      sourceRatio > targetRatio ? image.naturalHeight * targetRatio : image.naturalWidth;
    const sourceHeight =
      sourceRatio > targetRatio ? image.naturalHeight : image.naturalWidth / targetRatio;
    const sourceX = (image.naturalWidth - sourceWidth) / 2;
    const sourceY = (image.naturalHeight - sourceHeight) / 2;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('CANVAS_UNAVAILABLE');

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.fillStyle = '#f6efe2';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);

    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
