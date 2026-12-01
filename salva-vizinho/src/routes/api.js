import { Router } from 'express';
import { RISK_AREAS, VULNERABILITY_PROFILES } from '../config/salvaVizinhoData.js';
import { validateSosPayload } from '../validators/sosValidator.js';

export function createApiRouter({ repository, generatePlan, aiMode }) {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'salva-vizinho-api',
      aiMode,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/meta', (_req, res) => {
    res.json({
      areas: RISK_AREAS,
      profiles: Object.values(VULNERABILITY_PROFILES)
    });
  });

  router.get('/alerts', (_req, res) => {
    res.json(repository.list());
  });

  router.post('/sos', async (req, res, next) => {
    try {
      const validation = validateSosPayload(req.body);
      if (!validation.valid) {
        return res.status(400).json({ error: 'Dados inválidos.', details: validation.errors });
      }

      const data = validation.sanitized;
      const plan = await generatePlan(data);
      const alert = repository.create({ ...data, plan });
      return res.status(201).json({ alert });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/alerts/:id/accept', (req, res) => {
    const guardianName =
      typeof req.body?.guardianName === 'string' && req.body.guardianName.trim()
        ? req.body.guardianName.trim().slice(0, 60)
        : 'Guardião Voluntário da Rua';
    const updated = repository.accept(req.params.id, guardianName);
    if (!updated) return res.status(404).json({ error: 'Alerta SOS não encontrado.' });
    return res.json({ alert: updated });
  });

  router.post('/alerts/:id/complete', (req, res) => {
    const updated = repository.complete(req.params.id);
    if (!updated) return res.status(404).json({ error: 'Alerta SOS não encontrado.' });
    return res.json({ alert: updated });
  });

  return router;
}
