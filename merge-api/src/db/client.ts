import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const createPrismaClient = (): PrismaClient => {
  return new PrismaClient({
    log: [
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'warn' },
    ],
  });
};

// Singleton: reuse client across hot-reloads in development
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.__prisma ?? (global.__prisma = createPrismaClient());

(prisma as unknown as { $on: (event: string, cb: (e: unknown) => void) => void })
  .$on('error', (e) => logger.error('Prisma error', { e }));

(prisma as unknown as { $on: (event: string, cb: (e: unknown) => void) => void })
  .$on('warn', (e) => logger.warn('Prisma warning', { e }));

export const connectDatabase = async (): Promise<void> => {
  await prisma.$connect();
  logger.info('Database connection established');
};

export const disconnectDatabase = async (): Promise<void> => {
  await prisma.$disconnect();
  logger.info('Database connection closed');
};
