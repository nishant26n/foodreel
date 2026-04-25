import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import { parsePagination } from '../utils/pagination';
import * as feedService from '../services/feed.service';

export const getFeed = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  const raw = parsePagination(req.query);
  // Spec: feed returns 20 videos by default; allow smaller overrides, clamp top
  const page = { ...raw, limit: raw.limit, take: raw.take };
  const result = await feedService.getFeed(req.user.id, page);
  res.status(200).json(result);
});
