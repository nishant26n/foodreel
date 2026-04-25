import { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import { parsePagination } from '../utils/pagination';
import * as videoService from '../services/video.service';
import { uploadVideoBuffer, CloudinaryUploadError } from '../utils/cloudinary';

const httpsUrl = (field: string) =>
  z
    .string({ required_error: `${field} is required` })
    .trim()
    .min(1, `${field} is required`)
    .url(`${field} must be a valid URL`)
    .refine((v) => /^https:\/\//i.test(v), {
      message: `${field} must be a valid HTTPS URL (http:// and local file paths are not allowed)`,
    });

const GENERIC_VALUES = new Set([
  'food',
  'test',
  'testing',
  'sample',
  'example',
  'foo',
  'bar',
  'baz',
  'dish',
  'restaurant',
  'location',
  'video',
  'n/a',
  'na',
  'none',
  'unknown',
]);

const notGeneric = (field: string) =>
  (v: string) => !GENERIC_VALUES.has(v.trim().toLowerCase());

const textField = (field: string, min: number, max: number) =>
  z
    .string({ required_error: `${field} is required` })
    .trim()
    .min(min, `${field} must be at least ${min} characters`)
    .max(max, `${field} must be at most ${max} characters`)
    .refine(notGeneric(field), {
      message: `${field} is too generic — use the real ${field}`,
    });

export const videoCreateSchema = z.object({
  title: textField('title', 3, 100),
  videoUrl: httpsUrl('videoUrl'),
  thumbnail: httpsUrl('thumbnail').optional(),
  dishName: textField('dishName', 2, 50),
  restaurantName: textField('restaurantName', 2, 100),
  location: textField('location', 2, 50),
});

// Same rules, minus URL fields — used by POST /videos/upload (multipart)
// where videoUrl is derived from the Cloudinary response.
export const videoUploadCreateSchema = videoCreateSchema.omit({
  videoUrl: true,
  thumbnail: true,
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});

export const createVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  const video = await videoService.createVideo(req.user.id, req.body);
  res.status(201).json({ success: true, data: video });
});

/**
 * One-shot: accepts a multipart request with the video file plus its
 * metadata, uploads to Cloudinary, and persists a Video row in one call.
 *
 * Body (multipart/form-data): file (required, video/*), title, dishName,
 * restaurantName, location.
 */
export const createVideoFromUpload = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  if (!req.file) {
    throw new HttpError(400, 'No file provided. Use multipart/form-data with key "file".');
  }
  if (!req.file.buffer || req.file.size === 0) {
    throw new HttpError(400, 'Uploaded file is empty');
  }

  let cloudinaryUrl: string;
  try {
    const result = await uploadVideoBuffer(req.file.buffer);
    cloudinaryUrl = result.url;
  } catch (err) {
    if (err instanceof CloudinaryUploadError) {
      console.error('[cloudinary]', { message: err.message, httpCode: err.httpCode, raw: err.raw });
      const clientStatus =
        err.httpCode && err.httpCode >= 400 && err.httpCode < 500 && err.httpCode !== 401 ? 400 : 500;
      throw new HttpError(clientStatus, `Cloudinary: ${err.message}`);
    }
    const message = err instanceof Error ? err.message : String(err);
    throw new HttpError(500, `Upload failed: ${message}`);
  }

  const video = await videoService.createVideo(req.user.id, {
    ...req.body,
    videoUrl: cloudinaryUrl,
  });
  res.status(201).json({ success: true, data: video });
});

export const listVideos = asyncHandler(async (req: Request, res: Response) => {
  const page = parsePagination(req.query);
  const result = await videoService.listVideos(page, req.user?.id);
  res.status(200).json(result);
});

export const getVideo = asyncHandler(async (req: Request, res: Response) => {
  const video = await videoService.getVideoById(req.params.id, req.user?.id);
  res.status(200).json(video);
});

export const deleteVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  await videoService.deleteVideo(req.params.id, req.user.id);
  res.status(204).send();
});
