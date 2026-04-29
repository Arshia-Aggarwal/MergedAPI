import { prisma } from '../db/client';
import { Prisma } from '@prisma/client';

export interface CreateMergeRecordInput {
  arrayA: number[];
  arrayB: number[];
  resultArray: number[];
  resultLength: number;
  durationMs: number;
}

export interface MergeRecord {
  id: string;
  arrayA: number[];
  arrayB: number[];
  resultArray: number[];
  resultLength: number;
  durationMs: number;
  createdAt: Date;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const mergeRepository = {
  /**
   * Persist a new merge record and return the saved entity.
   */
  async create(input: CreateMergeRecordInput): Promise<MergeRecord> {
    return prisma.mergeRecord.create({ data: input });
  },

  /**
   * Return paginated records whose resultLength equals the given value.
   * Uses an indexed column for efficient lookup at scale.
   */
  async findByResultLength(
    length: number,
    page: number,
    limit: number
  ): Promise<PaginatedResult<MergeRecord>> {
    const where: Prisma.MergeRecordWhereInput = { resultLength: length };

    const [total, data] = await prisma.$transaction([
      prisma.mergeRecord.count({ where }),
      prisma.mergeRecord.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Retrieve a single record by primary key.
   */
  async findById(id: string): Promise<MergeRecord | null> {
    return prisma.mergeRecord.findUnique({ where: { id } });
  },
};
