import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import mergeRoutes from './routes/merge.routes';
import { errorHandler, notFound } from './middleware/errorHandler';
import { config } from './config';
import { logger } from './utils/logger';

export const createApp = (): Application => {
  const app = express();

  // ── Security ──────────────────────────────────────────────────────────────
  app.use(helmet());
  app.use(cors({ origin: '*', methods: ['GET', 'POST'] }));
  app.disable('x-powered-by');

  // ── Performance ───────────────────────────────────────────────────────────
  app.use(compression());

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // ── Logging ───────────────────────────────────────────────────────────────
  if (config.env !== 'test') {
    app.use(
      morgan('combined', {
        stream: { write: (msg) => logger.http(msg.trimEnd()) },
      })
    );
  }

  // ── Rate limiting ─────────────────────────────────────────────────────────
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: { statusCode: 429, message: 'Too many requests, slow down.' },
    },
  });
  app.use('/api', limiter);

  // ── Health check ──────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ── Routes ────────────────────────────────────────────────────────────────
  app.use('/api/v1/merge', mergeRoutes);

  // ── Error handling ────────────────────────────────────────────────────────
  app.use(notFound);
  app.use(errorHandler);

  return app;
};
