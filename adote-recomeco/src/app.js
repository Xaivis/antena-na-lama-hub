import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { DonationRepository } from './repositories/donationRepository.js';
import { analyzeLossWithAI } from './services/antifraudAiService.js';
import { createApiRouter } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(options = {}) {
  const app = express();
  const dataFilePath = options.dataFilePath || path.resolve(__dirname, '../data/donations.json');
  const repository = options.repository || new DonationRepository(dataFilePath);
  const analyzeLoss = options.analyzeLoss || analyzeLossWithAI;
  const aiMode = options.aiMode || (process.env.GEMINI_API_KEY ? 'gemini' : 'fallback');

  app.use(express.json({ limit: '10mb' }));
  app.use('/shared', express.static(path.resolve(__dirname, '../../shared')));
  app.use(express.static(path.resolve(__dirname, '../public')));
  app.use('/api', createApiRouter({ repository, analyzeLoss, aiMode }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(__dirname, '../public/index.html'));
  });

  return app;
}
