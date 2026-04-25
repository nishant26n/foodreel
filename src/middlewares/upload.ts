import { Request, Response, NextFunction, RequestHandler } from 'express';
import multer, { MulterError } from 'multer';
import { HttpError } from '../utils/httpError';

const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.memoryStorage();

const fileFilter: multer.Options['fileFilter'] = (_req, file, cb) => {
  if (!file.mimetype || !file.mimetype.startsWith('video/')) {
    return cb(new HttpError(400, 'Only video files are allowed'));
  }
  cb(null, true);
};

const uploader = multer({
  storage,
  limits: { fileSize: MAX_VIDEO_BYTES, files: 1 },
  fileFilter,
});

/**
 * Wrap multer's callback-style error handling so errors flow into our
 * global error middleware with consistent HTTP status + JSON shape.
 */
export const uploadVideo = (field = 'file'): RequestHandler => {
  const handler = uploader.single(field);
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, (err: unknown) => {
      if (!err) return next();
      if (err instanceof MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new HttpError(400, 'File too large (max 10MB)'));
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(new HttpError(400, `Unexpected field; expected "${field}"`));
        }
        return next(new HttpError(400, err.message));
      }
      return next(err);
    });
  };
};
