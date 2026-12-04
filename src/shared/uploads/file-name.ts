import { randomBytes } from 'node:crypto';
import { extname } from 'node:path';
import { ALLOWED_IMAGE_MIME } from '../../constants/index.js';

export type AllowedImageMime = typeof ALLOWED_IMAGE_MIME[number];

const MIME_TO_EXT: Record<AllowedImageMime, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

export function extensionForMime(mime: string): string | null {
  return MIME_TO_EXT[mime as AllowedImageMime] ?? null;
}

export function generateFileId(): string {
  return randomBytes(12).toString('base64url');
}


export function buildFileName(mimetype: string, originalName: string): string {
  const ext = extensionForMime(mimetype) ?? extname(originalName).toLowerCase();
  return `${generateFileId()}${ext}`;
}
