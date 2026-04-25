import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { uploadVideo as uploadMiddleware } from '../middlewares/upload';
import { uploadVideo } from '../controllers/upload.controller';

const router = Router();

router.post('/', authenticate, uploadMiddleware('file'), uploadVideo);

export default router;
