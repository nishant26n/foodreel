import { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';
import * as interactionService from '../services/interaction.service';

export const watchSchema = z.object({
  watchTime: z.coerce.number().int().nonnegative(),
});

export const like = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  const result = await interactionService.toggleLike(req.user.id, req.params.id);
  res.status(200).json(result);
});

export const watch = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  const result = await interactionService.recordWatch(
    req.user.id,
    req.params.id,
    req.body.watchTime,
  );
  res.status(201).json(result);
});

export const save = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new HttpError(401, 'Unauthorized');
  const result = await interactionService.toggleSave(req.user.id, req.params.id);
  res.status(200).json(result);
});
