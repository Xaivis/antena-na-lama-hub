import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { CheckRepository } from './repositories/checkRepository.js';
import { verifyClaimWithAI } from './services/factCheckAiService.js';
import { createApiRouter } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(options = {}) {
  const app = express();
  const dataFilePath = options.dataFilePath || path.resolve(__dirname, '../data/checks.json');
  const repository = options.repository || new CheckRepository(dataFilePath);
  const verifyClaim = options.verifyClaim || verifyClaimWithAI;
  const aiMode = options.aiMode || (process.env.GEMINI_API_KEY ? 'gemini' : 'fallback');

  app.use(express.json({ limit: '10mb' }));
  app.use('/shared', express.static(path.resolve(__dirname, '../../shared')));
  app.use(express.static(path.resolve(__dirname, '../public')));
  app.use('/api', createApiRouter({ repository, verifyClaim, aiMode }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(__dirname, '../public/index.html'));
  });

  return app;
}
