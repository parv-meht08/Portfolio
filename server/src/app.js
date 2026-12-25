import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { connectRouter } from './routes/connect.js';
import { ValidationError } from './validate.js';

export function createApp({ clientUrl, isProduction = false, ...services }) {
  const app = express();

  // Hosts like Render sit behind one proxy. Without this, every visitor would
  // share a single rate limit.
  if (isProduction) app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: clientUrl, methods: ['GET', 'POST'] }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      database: services.isDatabaseReady() ? 'connected' : 'disconnected',
      uptime: Math.round(process.uptime()),
    });
  });

  app.use('/api/connect', connectRouter(services));

  app.use((_req, res) => res.status(404).json({ error: { message: 'Not found' } }));

  // Express recognises error handlers by their four arguments.
  app.use((error, _req, res, _next) => {
    if (error instanceof ValidationError) {
      res.status(400).json({ error: { field: error.field, message: error.message } });
      return;
    }
    // Broken or oversized JSON.
    if (error.status >= 400 && error.status < 500) {
      res.status(error.status).json({ error: { message: 'That request could not be read.' } });
      return;
    }
    console.error(error);
    res.status(500).json({ error: { message: 'Something went wrong on the server.' } });
  });

  return app;
}
