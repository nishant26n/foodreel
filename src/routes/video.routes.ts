import { Router } from 'express';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { uploadVideo as uploadMiddleware } from '../middlewares/upload';
import {
  createVideo,
  createVideoFromUpload,
  listVideos,
  getVideo,
  deleteVideo,
  videoCreateSchema,
  videoUploadCreateSchema,
} from '../controllers/video.controller';
import {
  like,
  watch,
  save,
  watchSchema,
} from '../controllers/interaction.controller';
import {
  list as listComments,
  create as createComment,
  commentSchema,
} from '../controllers/comment.controller';

const router = Router();

// Public reads (with optional auth so we can decorate isLiked/isSaved)
router.get('/', optionalAuth, listVideos);

// One-shot multipart: file + metadata → Cloudinary → Video row.
// Must precede the "/:id" routes to avoid matching as an id.
router.post(
  '/upload',
  authenticate,
  uploadMiddleware('file'),
  validate(videoUploadCreateSchema),
  createVideoFromUpload,
);

router.get('/:id', optionalAuth, getVideo);

// Auth-only writes
router.post('/', authenticate, validate(videoCreateSchema), createVideo);
router.delete('/:id', authenticate, deleteVideo);

// Interactions
router.post('/:id/like', authenticate, like);
router.post('/:id/watch', authenticate, validate(watchSchema), watch);
router.post('/:id/save', authenticate, save);

router.get('/:id/comments', optionalAuth, listComments);
router.post('/:id/comments', authenticate, validate(commentSchema), createComment);

export default router;
