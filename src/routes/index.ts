import { Router } from 'express';
import authRoutes from './auth.routes';
import videoRoutes from './video.routes';
import feedRoutes from './feed.routes';
import uploadRoutes from './upload.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

router.use('/auth', authRoutes);
router.use('/videos', videoRoutes);
router.use('/feed', feedRoutes);
router.use('/upload', uploadRoutes);

export default router;
