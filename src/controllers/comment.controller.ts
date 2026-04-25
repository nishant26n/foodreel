import { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import * as commentService from '../services/comment.service';

export const commentSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(500, 'Comment must be at most 500 characters'),
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const items = await commentService.listComments(req.params.id);
  res.status(200).json({ data: items });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  const item = await commentService.createComment(
    req.user.id,
    req.params.id,
    req.body.text,
  );
  res.status(201).json(item);
});
