import request from 'supertest';
import { createApp } from '../src/app';
import { prisma } from '../src/db/client';
import { Application } from 'express';

// Mock Prisma so tests run without a live database
jest.mock('../src/db/client', () => ({
  prisma: {
    mergeRecord: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn(),
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  },
  connectDatabase: jest.fn(),
  disconnectDatabase: jest.fn(),
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

const makeRecord = (overrides = {}) => ({
  id: 'test-id-1',
  arrayA: [1, 3],
  arrayB: [2, 4],
  resultArray: [1, 2, 3, 4],
  resultLength: 4,
  durationMs: 1,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});

let app: Application;

beforeAll(() => {
  app = createApp();
});

beforeEach(() => jest.clearAllMocks());

// ─── POST /api/v1/merge ───────────────────────────────────────────────────────

describe('POST /api/v1/merge', () => {
  it('returns 201 with the merged array', async () => {
    (mockPrisma.mergeRecord.create as jest.Mock).mockResolvedValue(makeRecord());

    const res = await request(app)
      .post('/api/v1/merge')
      .send({ arrayA: [1, 3], arrayB: [2, 4] });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.resultArray).toEqual([1, 2, 3, 4]);
    expect(res.body.data.resultLength).toBe(4);
  });

  it('returns 400 when arrays contain non-integers', async () => {
    const res = await request(app)
      .post('/api/v1/merge')
      .send({ arrayA: [1.5, 3], arrayB: [2] });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when arrayA is missing', async () => {
    const res = await request(app)
      .post('/api/v1/merge')
      .send({ arrayB: [1, 2] });

    expect(res.status).toBe(400);
  });

  it('returns 422 when arrayA is not sorted', async () => {
    const res = await request(app)
      .post('/api/v1/merge')
      .send({ arrayA: [3, 1], arrayB: [2, 4] });

    expect(res.status).toBe(422);
    expect(res.body.error.details).toContain(
      'arrayA must be sorted in non-decreasing (ascending) order'
    );
  });

  it('returns 422 when arrayB is not sorted', async () => {
    const res = await request(app)
      .post('/api/v1/merge')
      .send({ arrayA: [1, 3], arrayB: [4, 2] });

    expect(res.status).toBe(422);
  });

  it('accepts two empty arrays and returns an empty result', async () => {
    (mockPrisma.mergeRecord.create as jest.Mock).mockResolvedValue(
      makeRecord({ arrayA: [], arrayB: [], resultArray: [], resultLength: 0 })
    );

    const res = await request(app)
      .post('/api/v1/merge')
      .send({ arrayA: [], arrayB: [] });

    expect(res.status).toBe(201);
    expect(res.body.data.resultArray).toEqual([]);
  });
});

// ─── GET /api/v1/merge/by-length/:length ─────────────────────────────────────

describe('GET /api/v1/merge/by-length/:length', () => {
  it('returns 200 with matching records and pagination', async () => {
    const record = makeRecord();
    (mockPrisma.$transaction as jest.Mock).mockResolvedValue([1, [record]]);

    const res = await request(app).get('/api/v1/merge/by-length/4');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.total).toBe(1);
  });

  it('returns 200 with empty data when no records match', async () => {
    (mockPrisma.$transaction as jest.Mock).mockResolvedValue([0, []]);

    const res = await request(app).get('/api/v1/merge/by-length/999');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });

  it('returns 400 for a non-numeric length', async () => {
    const res = await request(app).get('/api/v1/merge/by-length/abc');
    expect(res.status).toBe(400);
  });
});

// ─── GET /api/v1/merge/:id ────────────────────────────────────────────────────

describe('GET /api/v1/merge/:id', () => {
  it('returns 200 with the record when it exists', async () => {
    (mockPrisma.mergeRecord.findUnique as jest.Mock).mockResolvedValue(makeRecord());

    const res = await request(app).get('/api/v1/merge/test-id-1');

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe('test-id-1');
  });

  it('returns 404 when the record does not exist', async () => {
    (mockPrisma.mergeRecord.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get('/api/v1/merge/nonexistent-id');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ─── Health check ─────────────────────────────────────────────────────────────

describe('GET /health', () => {
  it('returns 200 with ok status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
