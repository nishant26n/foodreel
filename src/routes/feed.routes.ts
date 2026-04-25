import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { getFeed } from '../controllers/feed.controller';

const router = Router();

router.get('/', authenticate, getFeed);

export default router;
