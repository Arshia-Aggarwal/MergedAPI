import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { isNonDecreasing } from '../utils/mergeArrays';
import { ApiError } from './errorHandler';

type RequestSection = 'body' | 'query' | 'params';

export const validate =
  (schema: ZodSchema, from: RequestSection = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[from]);
    if (!result.success) {
      const messages = (result.error as ZodError).errors.map(
        (e) => `${e.path.join('.')}: ${e.message}`
      );
      return next(new ApiError(400, 'Validation failed', messages));
    }
    // Cast required: req.query / req.params are not typed as `any`, but we
    // deliberately replace them with the Zod-parsed (and coerced) value.
    (req as Record<string, unknown>)[from] = result.data;
    next();
  };

/**
 * Extra guard: reject arrays that are not sorted ascending.
 * Zod handles type/range; this handles ordering invariant.
 */
export const assertSorted = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const { arrayA, arrayB } = req.body as { arrayA: number[]; arrayB: number[] };
  const errors: string[] = [];

  if (!isNonDecreasing(arrayA)) {
    errors.push('arrayA must be sorted in non-decreasing (ascending) order');
  }
  if (!isNonDecreasing(arrayB)) {
    errors.push('arrayB must be sorted in non-decreasing (ascending) order');
  }
  if (errors.length > 0) {
    return next(new ApiError(422, 'Arrays must be sorted', errors));
  }
  next();
};
