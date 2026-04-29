import { Router } from 'express';
import { mergeController } from '../controllers/merge.controller';
import { validate, assertSorted } from '../middleware/validate';
import { mergeRequestSchema, byLengthQuerySchema } from '../middleware/schemas';

const router = Router();

/**
 * @route   POST /api/v1/merge
 * @desc    Merge two sorted integer arrays and persist the result
 * @access  Public
 */
router.post(
  '/',
  validate(mergeRequestSchema, 'body'),
  assertSorted,
  mergeController.merge
);

/**
 * @route   GET /api/v1/merge/by-length/:length
 * @desc    Retrieve merge records whose result has a specific length
 * @access  Public
 * @query   page, limit
 */
router.get(
  '/by-length/:length',
  (req, _res, next) => {
    // move path param into query so the single schema handles everything
    req.query.length = req.params.length;
    next();
  },
  validate(byLengthQuerySchema, 'query'),
  mergeController.getByLength
);

/**
 * @route   GET /api/v1/merge/:id
 * @desc    Retrieve a single merge record by id
 * @access  Public
 */
router.get('/:id', mergeController.getById);

export default router;
