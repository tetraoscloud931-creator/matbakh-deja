import { fileToJpegDataUrl, normalizeImageUrl } from './imageUpload';

export const normalizeContactPhotoUrl = normalizeImageUrl;

export function fileToContactPhoto(file: File): Promise<string> {
  return fileToJpegDataUrl(file, 320, 320, 0.82);
}
