import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { VULNERABILITY_PROFILES } from '../config/salvaVizinhoData.js';
import { buildFallbackEvacuationPlan } from '../services/evacuationAiService.js';

function buildSeedAlerts() {
  const plan1 = buildFallbackEvacuationPlan(
    { residentName: 'Dona Tereza (Barreira UR-2)', areaName: 'Ibura (UR-2 / Barreira)', profileId: 'idoso_acamado' },
    'seed'
  );
  const plan2 = buildFallbackEvacuationPlan(
    { residentName: 'Seu Antônio (Rua do Canal)', areaName: 'Canal do Arruda', profileId: 'cadeirante' },
    'seed'
  );

  return [
    {
      id: 'sos-ibura-01',
      createdAt: '2026-11-12T22:15:00.000Z',
      residentName: 'Dona Tereza (Barreira UR-2)',
      areaName: 'Ibura (UR-2 / Barreira)',
      profileId: 'idoso_acamado',
      profileLabel: VULNERABILITY_PROFILES.idoso_acamado.label,
      profileEmoji: VULNERABILITY_PROFILES.idoso_acamado.emoji,
      notes: 'Usa medicação de pressão contínua; escada curta na entrada.',
      status: 'ativo',
      guardianName: null,
      plan: { ...plan1, source: 'gemini' }
    },
    {
      id: 'sos-arruda-02',
      createdAt: '2026-11-12T21:40:00.000Z',
      residentName: 'Seu Antônio (Rua do Canal)',
      areaName: 'Canal do Arruda',
      profileId: 'cadeirante',
      profileLabel: VULNERABILITY_PROFILES.cadeirante.label,
      profileEmoji: VULNERABILITY_PROFILES.cadeirante.emoji,
      notes: 'Água começou a subir na calçada.',
      status: 'seguro',
      guardianName: 'Rafael (Guardião Pró-Criança)',
      plan: { ...plan2, source: 'gemini' }
    }
  ];
}

export class AlertRepository {
  constructor(filePath) {
    this.filePath = filePath;
    this._ensureStore();
  }

  _ensureStore() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(buildSeedAlerts(), null, 2), 'utf8');
    }
  }

  _read() {
    this._ensureStore();
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  _write(alerts) {
    this._ensureStore();
    fs.writeFileSync(this.filePath, JSON.stringify(alerts, null, 2), 'utf8');
  }

  list() {
    const alerts = this._read().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const summary = {
      total: alerts.length,
      ativos: alerts.filter((a) => a.status === 'ativo').length,
      emAtendimento: alerts.filter((a) => a.status === 'em_atendimento').length,
      seguros: alerts.filter((a) => a.status === 'seguro').length
    };
    return { summary, alerts };
  }

  create({ residentName, areaName, profileId, notes, plan }) {
    const alerts = this._read();
    const profile = VULNERABILITY_PROFILES[profileId];
    const alert = {
      id: `sos-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      residentName,
      areaName,
      profileId,
      profileLabel: profile.label,
      profileEmoji: profile.emoji,
      notes: notes || '',
      status: 'ativo',
      guardianName: null,
      plan
    };
    alerts.unshift(alert);
    this._write(alerts);
    return alert;
  }

  accept(id, guardianName = 'Guardião da Rua') {
    const alerts = this._read();
    const target = alerts.find((a) => a.id === id);
    if (!target) return null;
    target.status = 'em_atendimento';
    target.guardianName = guardianName;
    this._write(alerts);
    return target;
  }

  complete(id) {
    const alerts = this._read();
    const target = alerts.find((a) => a.id === id);
    if (!target) return null;
    target.status = 'seguro';
    this._write(alerts);
    return target;
  }
}
