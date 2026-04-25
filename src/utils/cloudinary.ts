import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

export interface CloudinaryVideoUploadResult {
  url: string;
  publicId: string;
  durationSeconds?: number;
  bytes: number;
  format?: string;
}

export class CloudinaryUploadError extends Error {
  constructor(message: string, public httpCode?: number, public raw?: unknown) {
    super(message);
    this.name = 'CloudinaryUploadError';
  }
}

const toUploadError = (error: unknown): CloudinaryUploadError => {
  if (error instanceof CloudinaryUploadError) return error;
  if (error && typeof error === 'object') {
    const anyErr = error as { message?: string; http_code?: number; error?: { message?: string } };
    const msg =
      anyErr.message ||
      anyErr.error?.message ||
      JSON.stringify(error);
    return new CloudinaryUploadError(msg, anyErr.http_code, error);
  }
  return new CloudinaryUploadError(String(error));
};

const CLOUDINARY_VIDEO_RE =
  /^(https?:\/\/res\.cloudinary\.com\/[^/]+\/video\/upload\/)(.*)$/i;
const VIDEO_EXT_RE = /\.(mp4|mov|m4v|webm|mkv|avi)$/i;

/**
 * If `videoUrl` is a Cloudinary-hosted video, produce a poster-frame JPEG
 * using the `so_0` (seek offset = 0s) transformation. Returns null for
 * non-Cloudinary URLs so the caller can leave thumbnail blank.
 */
export const deriveCloudinaryThumbnail = (videoUrl: string): string | null => {
  const match = videoUrl.match(CLOUDINARY_VIDEO_RE);
  if (!match) return null;
  const [, prefix, rest] = match;
  const withTransform = rest.startsWith('so_') ? rest : `so_0/${rest}`;
  const asJpg = withTransform.replace(VIDEO_EXT_RE, '.jpg');
  // If the URL had no recognisable extension, force .jpg suffix
  const final = asJpg === withTransform ? `${withTransform}.jpg` : asJpg;
  return `${prefix}${final}`;
};

export const uploadVideoBuffer = (
  buffer: Buffer,
  folder = 'foodreels/videos',
): Promise<CloudinaryVideoUploadResult> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: 'video', folder },
      (error, result) => {
        if (error) return reject(toUploadError(error));
        if (!result) return reject(new CloudinaryUploadError('Cloudinary returned no result'));
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          durationSeconds: result.duration,
          bytes: result.bytes,
          format: result.format,
        });
      },
    );
    stream.on('error', (err) => reject(toUploadError(err)));
    stream.end(buffer);
  });
