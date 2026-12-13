import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { AlertRepository } from './repositories/alertRepository.js';
import { generateEvacuationPlan } from './services/evacuationAiService.js';
import { createApiRouter } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(options = {}) {
  const app = express();
  const dataFilePath = options.dataFilePath || path.resolve(__dirname, '../data/alerts.json');
  const repository = options.repository || new AlertRepository(dataFilePath);
  const generatePlan = options.generatePlan || generateEvacuationPlan;
  const aiMode = options.aiMode || (process.env.GEMINI_API_KEY ? 'gemini' : 'fallback');

  app.use(express.json({ limit: '2mb' }));
  app.use('/shared', express.static(path.resolve(__dirname, '../../shared')));
  app.use(express.static(path.resolve(__dirname, '../public')));
  app.use('/api', createApiRouter({ repository, generatePlan, aiMode }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(__dirname, '../public/index.html'));
  });

  return app;
}
