import { Request, Response, NextFunction, RequestHandler } from 'express';
import { ZodSchema } from 'zod';
import { HttpError } from '../utils/httpError';

type Source = 'body' | 'query' | 'params';

export const validate =
  (schema: ZodSchema, source: Source = 'body'): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(
        new HttpError(400, 'Validation failed', result.error.flatten().fieldErrors),
      );
    }
    // Mutate in place so controllers read the parsed (coerced) values
    (req as unknown as Record<Source, unknown>)[source] = result.data;
    return next();
  };
