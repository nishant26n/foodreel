import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import { uploadVideoBuffer, CloudinaryUploadError } from '../utils/cloudinary';

export const uploadVideo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new HttpError(400, 'No file provided. Use multipart/form-data with key "file".');
  }
  if (!req.file.buffer || req.file.size === 0) {
    throw new HttpError(400, 'Uploaded file is empty');
  }

  try {
    const result = await uploadVideoBuffer(req.file.buffer);
    return res.status(201).json({
      success: true,
      data: {
        url: result.url,
        publicId: result.publicId,
        bytes: result.bytes,
        format: result.format,
        durationSeconds: result.durationSeconds,
      },
    });
  } catch (err) {
    if (err instanceof CloudinaryUploadError) {
      console.error('[cloudinary]', { message: err.message, httpCode: err.httpCode, raw: err.raw });
      // 401 from Cloudinary → our 500 (server misconfig); 4xx content issues → 400
      const clientStatus = err.httpCode && err.httpCode >= 400 && err.httpCode < 500 && err.httpCode !== 401
        ? 400
        : 500;
      throw new HttpError(clientStatus, `Cloudinary: ${err.message}`);
    }
    const message = err instanceof Error ? err.message : String(err);
    throw new HttpError(500, `Upload failed: ${message}`);
  }
});
