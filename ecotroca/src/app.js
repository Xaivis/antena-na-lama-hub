import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { EcoTrocaRepository } from './repositories/ecotrocaRepository.js';
import { analyzeRecyclablesWithAI } from './services/recyclablesAiService.js';
import { createApiRouter } from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(options = {}) {
  const app = express();
  const dataFilePath = options.dataFilePath || path.resolve(__dirname, '../data/ecotroca.json');
  const repository = options.repository || new EcoTrocaRepository(dataFilePath);
  const analyzeRecyclables = options.analyzeRecyclables || analyzeRecyclablesWithAI;
  const aiMode = options.aiMode || (process.env.GEMINI_API_KEY ? 'gemini' : 'fallback');

  app.use(express.json({ limit: '10mb' }));
  app.use('/shared', express.static(path.resolve(__dirname, '../../shared')));
  app.use(express.static(path.resolve(__dirname, '../public')));

  app.use('/api', createApiRouter({ repository, analyzeRecyclables, aiMode }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(__dirname, '../public/index.html'));
  });

  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Imagem muito grande. Tente uma foto menor.' });
    }
    return res.status(500).json({ error: 'Erro interno no servidor EcoTroca.' });
  });

  return app;
}
