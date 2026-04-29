import { mergeSortedArrays } from '../utils/mergeArrays';
import {
  mergeRepository,
  MergeRecord,
  PaginatedResult,
} from '../repositories/merge.repository';
import { logger } from '../utils/logger';

export interface MergeResult {
  id: string;
  resultArray: number[];
  resultLength: number;
  durationMs: number;
  createdAt: Date;
}

export const mergeService = {
  /**
   * Execute the merge, measure wall-clock duration, and persist the
   * full request/response to the database.
   */
  async mergeAndPersist(
    arrayA: number[],
    arrayB: number[]
  ): Promise<MergeResult> {
    const startTime = process.hrtime.bigint();
    const resultArray = mergeSortedArrays(arrayA, arrayB);
    const endTime = process.hrtime.bigint();

    const durationMs = Number((endTime - startTime) / BigInt(1_000_000));

    const record = await mergeRepository.create({
      arrayA,
      arrayB,
      resultArray,
      resultLength: resultArray.length,
      durationMs,
    });

    logger.debug('Merge persisted', {
      id: record.id,
      inputSizes: { a: arrayA.length, b: arrayB.length },
      resultLength: resultArray.length,
      durationMs,
    });

    return {
      id: record.id,
      resultArray: record.resultArray,
      resultLength: record.resultLength,
      durationMs: record.durationMs,
      createdAt: record.createdAt,
    };
  },

  /**
   * Retrieve paginated historical records filtered by result array length.
   */
  async getByResultLength(
    length: number,
    page: number,
    limit: number
  ): Promise<PaginatedResult<MergeRecord>> {
    return mergeRepository.findByResultLength(length, page, limit);
  },

  /**
   * Retrieve a single merge record by its id.
   */
  async getById(id: string): Promise<MergeRecord | null> {
    return mergeRepository.findById(id);
  },
};
