import { Router } from 'express';
import { FLOOD_ZONES_48H, ITEM_CATEGORIES } from '../config/floodZonesData.js';
import { runAntifraudGate } from '../services/antifraudAiService.js';

export function createApiRouter({ repository, analyzeLoss, aiMode }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'adote-recomeco-api',
      aiMode,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/meta', (_req, res) => {
    res.json({
      zones: FLOOD_ZONES_48H,
      items: ITEM_CATEGORIES
    });
  });

  router.get('/requests', (_req, res) => {
    res.json(repository.list());
  });

  router.post('/requests', async (req, res, next) => {
    try {
      const { familyName, neighborhood, imageBase64, captureSource, itemHint, notes } = req.body || {};

      if (typeof familyName !== 'string' || familyName.trim().length < 2) {
        return res.status(400).json({ error: 'Informe o nome da família ou responsável.' });
      }
      if (typeof imageBase64 !== 'string' || imageBase64.trim().length < 20) {
        return res.status(400).json({ error: 'Capture uma foto ao vivo do ambiente atingido.' });
      }

      const gate = runAntifraudGate({
        imageBase64: imageBase64.trim(),
        captureSource,
        neighborhood,
        knownHashes: repository.getKnownHashes()
      });

      if (!gate.approved) {
        const blockedFrauds = repository.recordBlockedFraud();
        return res.status(422).json({
          blocked: true,
          code: gate.code,
          error: gate.reason,
          blockedFrauds
        });
      }

      const audit = await analyzeLoss(
        {
          imageBase64: imageBase64.trim(),
          neighborhood,
          itemHint,
          notes: typeof notes === 'string' ? notes.trim().slice(0, 300) : ''
        },
        gate.zone
      );

      const request = repository.create({
        familyName: familyName.trim().slice(0, 80),
        neighborhood,
        notes: typeof notes === 'string' ? notes.trim().slice(0, 300) : '',
        imageHash: gate.imageHash,
        audit
      });

      return res.status(201).json({ request });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/requests/:id/adopt', (req, res) => {
    const donorName =
      typeof req.body?.donorName === 'string' && req.body.donorName.trim()
        ? req.body.donorName.trim().slice(0, 80)
        : 'Doador Solidário via Movimento Pró-Criança';
    const updated = repository.adopt(req.params.id, donorName);
    if (!updated) return res.status(404).json({ error: 'Pedido não encontrado.' });
    return res.json({ request: updated });
  });

  router.post('/requests/:id/deliver', (req, res) => {
    const updated = repository.deliver(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Pedido não encontrado.' });
    return res.json({ request: updated });
  });

  return router;
}
