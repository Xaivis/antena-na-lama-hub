import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { HACKATHON_STAGES } from './config/catalog.js';
import { buildLiveCatalog } from './services/statusService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '../..');

export function createHubApp(options = {}) {
  const app = express();
  const stages = options.stages || HACKATHON_STAGES;
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  app.use('/shared', express.static(path.join(WORKSPACE_ROOT, 'shared')));
  app.use(express.static(path.resolve(__dirname, '../public')));

  // Serve as capas ilustradas direto das pastas dos projetos ativos
  const previewMap = {
    'manguevivo.jpg': path.join(WORKSPACE_ROOT, 'manguevivo/public/assets/mangue-hero.jpg'),
    'ecotroca.jpg': path.join(WORKSPACE_ROOT, 'ecotroca/public/assets/ecotroca-hero.jpg'),
    'salva-vizinho.jpg': path.join(WORKSPACE_ROOT, 'salva-vizinho/public/assets/salvavizinho-hero.jpg'),
    'corta-boato.jpg': path.join(WORKSPACE_ROOT, 'corta-boato/public/assets/cortaboato-hero.jpg'),
    'adote-recomeco.svg': path.join(WORKSPACE_ROOT, 'adote-recomeco/public/assets/adoterecomeco-hero.svg')
  };

  app.get('/assets/previews/:file', (req, res) => {
    const filePath = previewMap[req.params.file];
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).end();
    }
    return res.sendFile(filePath);
  });

  app.get('/api/hub/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'antena-na-lama-hub',
      timestamp: new Date().toISOString()
    });
  });

  app.get('/api/hub/catalog', async (_req, res, next) => {
    try {
      const catalog = await buildLiveCatalog(stages, { fetchImpl });
      res.json(catalog);
    } catch (err) {
      next(err);
    }
  });

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.resolve(__dirname, '../public/index.html'));
  });

  return app;
}
