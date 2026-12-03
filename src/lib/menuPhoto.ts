import { fileToJpegDataUrl, normalizeImageUrl } from './imageUpload';

export const normalizeMenuPhotoUrl = normalizeImageUrl;

export function fileToMenuPhoto(file: File): Promise<string> {
  return fileToJpegDataUrl(file, 520, 325, 0.74);
}
