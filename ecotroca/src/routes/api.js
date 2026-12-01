import { Router } from 'express';
import { MATERIALS, NEIGHBORHOODS, REWARDS_CATALOG } from '../config/ecotrocaData.js';
import { validateCollectionPayload } from '../validators/collectionValidator.js';

export function createApiRouter({ repository, analyzeRecyclables, aiMode }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'ecotroca-api',
      aiMode,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/meta', (_req, res) => {
    res.json({
      neighborhoods: NEIGHBORHOODS,
      materials: Object.values(MATERIALS),
      rewards: REWARDS_CATALOG
    });
  });

  router.get('/dashboard', (_req, res) => {
    res.json(repository.getDashboard());
  });

  router.post('/collections', async (req, res, next) => {
    try {
      const validation = validateCollectionPayload(req.body);
      if (!validation.valid) {
        return res.status(400).json({
          error: 'Dados inválidos para registro de recicláveis.',
          details: validation.errors
        });
      }

      const data = validation.sanitized;
      const analysis = await analyzeRecyclables(data);
      const result = repository.createCollection({
        residentName: data.residentName,
        neighborhood: data.neighborhood,
        lat: data.lat,
        lng: data.lng,
        notes: data.notes,
        photoDataUrl: data.imageBase64,
        analysis
      });

      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/collections/:id/accept', (req, res) => {
    const collectorName =
      typeof req.body?.collectorName === 'string' && req.body.collectorName.trim()
        ? req.body.collectorName.trim().slice(0, 60)
        : 'Cooperativa Local Parceira';
    const updated = repository.acceptCollection(req.params.id, collectorName);
    if (!updated) {
      return res.status(404).json({ error: 'Chamado de coleta não encontrado.' });
    }
    return res.json({ collection: updated });
  });

  router.post('/collections/:id/complete', (req, res) => {
    const result = repository.completeCollection(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Chamado de coleta não encontrado.' });
    }
    return res.json(result);
  });

  router.post('/rewards/:id/redeem', (req, res) => {
    const result = repository.redeemReward(req.params.id);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.json({ voucher: result.voucher, wallet: result.wallet });
  });

  return router;
}
