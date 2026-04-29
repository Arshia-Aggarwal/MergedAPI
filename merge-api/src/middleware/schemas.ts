import { z } from 'zod';
import { config } from '../config';

const MAX_ARRAY_SIZE = 100_000;
const MIN_INT = -(2 ** 31);
const MAX_INT = 2 ** 31 - 1;

const sortedIntArray = (label: string) =>
  z
    .array(
      z
        .number({ invalid_type_error: `${label}: each element must be a number` })
        .int({ message: `${label}: elements must be integers` })
        .min(MIN_INT, { message: `${label}: integers must be >= ${MIN_INT}` })
        .max(MAX_INT, { message: `${label}: integers must be <= ${MAX_INT}` })
    )
    .max(MAX_ARRAY_SIZE, {
      message: `${label}: array length must not exceed ${MAX_ARRAY_SIZE}`,
    });

export const mergeRequestSchema = z.object({
  arrayA: sortedIntArray('arrayA'),
  arrayB: sortedIntArray('arrayB'),
});

export const byLengthQuerySchema = z.object({
  length: z
    .string()
    .regex(/^\d+$/, { message: 'length must be a non-negative integer' })
    .transform(Number),
  page: z
    .string()
    .optional()
    .default('1')
    .transform(Number)
    .pipe(z.number().int().min(1)),
  limit: z
    .string()
    .optional()
    .default(String(config.pagination.defaultLimit))
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1)
        .max(config.pagination.maxLimit)
    ),
});

export type MergeRequestDto = z.infer<typeof mergeRequestSchema>;
export type ByLengthQuery = z.infer<typeof byLengthQuerySchema>;
