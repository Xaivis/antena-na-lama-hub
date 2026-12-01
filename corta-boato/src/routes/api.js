import { Router } from 'express';
import { DEMO_CASES, OFFICIAL_BULLETIN } from '../config/officialBulletin.js';
import { validateVerifyPayload } from '../validators/verifyValidator.js';

export function createApiRouter({ repository, verifyClaim, aiMode }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'corta-boato-api',
      aiMode,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/bulletin', (_req, res) => {
    res.json({ bulletin: OFFICIAL_BULLETIN, demos: DEMO_CASES });
  });

  router.get('/checks', (_req, res) => {
    res.json(repository.list());
  });

  router.post('/verify', async (req, res, next) => {
    try {
      const validation = validateVerifyPayload(req.body);
      if (!validation.valid) {
        return res.status(400).json({ error: 'Dados inválidos.', details: validation.errors });
      }
      const data = validation.sanitized;
      const result = await verifyClaim(data);
      const record = repository.create({
        text: data.text,
        mediaType: data.mediaType,
        result
      });
      return res.status(201).json({ check: record });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
