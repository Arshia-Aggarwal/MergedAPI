import { Request, Response, NextFunction } from 'express';
import { mergeService } from '../services/merge.service';
import { MergeRequestDto, ByLengthQuery } from '../middleware/schemas';
import { ApiError } from '../middleware/errorHandler';

export const mergeController = {
  /**
   * POST /api/v1/merge
   * Accepts two sorted integer arrays, merges them, returns the result.
   */
  async merge(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { arrayA, arrayB } = req.body as MergeRequestDto;
      const result = await mergeService.mergeAndPersist(arrayA, arrayB);

      res.status(201).json({
        success: true,
        data: {
          id: result.id,
          resultArray: result.resultArray,
          resultLength: result.resultLength,
          durationMs: result.durationMs,
          createdAt: result.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/v1/merge/by-length/:length
   * Returns paginated records whose merged result has the given length.
   */
  async getByLength(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { length, page, limit } = req.query as unknown as ByLengthQuery;
      const result = await mergeService.getByResultLength(length, page, limit);

      res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/v1/merge/:id
   * Returns a single record by its unique identifier.
   */
  async getById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { id } = req.params;
      const record = await mergeService.getById(id);

      if (!record) {
        return next(new ApiError(404, `Merge record with id '${id}' not found`));
      }

      res.status(200).json({ success: true, data: record });
    } catch (err) {
      next(err);
    }
  },
};
