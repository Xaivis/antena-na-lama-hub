import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { REWARDS_CATALOG } from '../config/ecotrocaData.js';
import { computeHydraulicImpact } from '../services/recyclablesAiService.js';

function buildSeedState() {
  const seed1 = computeHydraulicImpact({ pet: 18, aluminio: 8, plastico_rigido: 2, papelao: 0 }, 'Canal do Arruda');
  const seed2 = computeHydraulicImpact({ pet: 10, aluminio: 14, plastico_rigido: 0, papelao: 3 }, 'Coque');
  const seed3 = computeHydraulicImpact({ pet: 24, aluminio: 6, plastico_rigido: 4, papelao: 2 }, 'Ibura');

  return {
    wallet: {
      owner: 'Jovem Guardião · RMR',
      balancePoints: 140,
      totalEarned: 220,
      vouchers: []
    },
    collections: [
      {
        id: 'eco-arruda-01',
        createdAt: '2026-11-12T09:10:00.000Z',
        residentName: 'Dona Maria (Arruda)',
        neighborhood: 'Canal do Arruda',
        lat: -8.0268,
        lng: -34.8925,
        status: 'pendente',
        collectorName: null,
        notes: 'Duas sacolas limpas perto da padaria da esquina.',
        photoDataUrl: null,
        analysis: {
          source: 'gemini',
          confidence: 0.93,
          summary: 'Saco transparente contendo 18 garrafas PET, 8 latinhas de alumínio e 2 embalagens rígidas.',
          ...seed1
        }
      },
      {
        id: 'eco-coque-02',
        createdAt: '2026-11-12T08:40:00.000Z',
        residentName: 'Lucas · Turma Pró-Criança',
        neighborhood: 'Coque',
        lat: -8.0695,
        lng: -34.8965,
        status: 'em_rota',
        collectorName: 'Coop. Recicla Capibaribe',
        notes: 'Separado após gincana da turma na sede.',
        photoDataUrl: null,
        analysis: {
          source: 'gemini',
          confidence: 0.91,
          summary: 'Lote comunitário com 10 PETs, 14 latinhas e 3 caixas de papelão dobradas.',
          ...seed2
        }
      },
      {
        id: 'eco-ibura-03',
        createdAt: '2026-11-11T17:20:00.000Z',
        residentName: 'Carla (UR-2 Ibura)',
        neighborhood: 'Ibura',
        lat: -8.1172,
        lng: -34.9412,
        status: 'coletado',
        collectorName: 'Seu João (Colaborador Local)',
        notes: 'Coleta entregue antes da chuva da noite.',
        photoDataUrl: null,
        analysis: {
          source: 'gemini',
          confidence: 0.95,
          summary: 'Grande volume de 24 garrafas PET, 6 latinhas, 4 plásticos rígidos e 2 papelões.',
          ...seed3
        }
      }
    ]
  };
}

export class EcoTrocaRepository {
  constructor(filePath) {
    this.filePath = filePath;
    this._ensureStore();
  }

  _ensureStore() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(buildSeedState(), null, 2), 'utf8');
    }
  }

  _read() {
    this._ensureStore();
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  _write(state) {
    this._ensureStore();
    fs.writeFileSync(this.filePath, JSON.stringify(state, null, 2), 'utf8');
  }

  getDashboard() {
    const state = this._read();
    const collections = [...state.collections].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const summary = collections.reduce(
      (acc, c) => {
        acc.totalItemsSaved += c.analysis?.totalItems || 0;
        acc.totalLitersSaved += c.analysis?.litersSaved || 0;
        acc.totalWeightKg = Number((acc.totalWeightKg + (c.analysis?.estimatedWeightKg || 0)).toFixed(2));
        if (c.status === 'pendente') acc.pendingCollections += 1;
        return acc;
      },
      { totalItemsSaved: 0, totalLitersSaved: 0, totalWeightKg: 0, pendingCollections: 0 }
    );

    return {
      summary,
      wallet: state.wallet,
      collections,
      rewards: REWARDS_CATALOG
    };
  }

  createCollection({ residentName, neighborhood, lat, lng, notes, photoDataUrl, analysis }) {
    const state = this._read();
    const collection = {
      id: `eco-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      residentName,
      neighborhood,
      lat,
      lng,
      status: 'pendente',
      collectorName: null,
      notes: notes || '',
      photoDataUrl: photoDataUrl || null,
      analysis
    };

    state.collections.unshift(collection);
    state.wallet.balancePoints += analysis.ecoPoints;
    state.wallet.totalEarned += analysis.ecoPoints;
    this._write(state);

    return { collection, wallet: state.wallet };
  }

  acceptCollection(id, collectorName = 'Colaborador Parceiro Local') {
    const state = this._read();
    const target = state.collections.find((c) => c.id === id);
    if (!target) return null;
    target.status = 'em_rota';
    target.collectorName = collectorName;
    this._write(state);
    return target;
  }

  completeCollection(id) {
    const state = this._read();
    const target = state.collections.find((c) => c.id === id);
    if (!target) return null;
    if (target.status !== 'coletado') {
      target.status = 'coletado';
      // Bônus comunitário de +15 EcoPontos ao concluir entrega com colaborador
      state.wallet.balancePoints += 15;
      state.wallet.totalEarned += 15;
      this._write(state);
    }
    return { collection: target, wallet: state.wallet };
  }

  redeemReward(rewardId) {
    const reward = REWARDS_CATALOG.find((r) => r.id === rewardId);
    if (!reward) {
      return { error: 'Recompensa não encontrada.', status: 404 };
    }

    const state = this._read();
    if (state.wallet.balancePoints < reward.costPoints) {
      return {
        error: `Saldo insuficiente. Você precisa de ${reward.costPoints} EcoPontos (saldo atual: ${state.wallet.balancePoints}).`,
        status: 400
      };
    }

    state.wallet.balancePoints -= reward.costPoints;
    const voucher = {
      code: `ECO-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      rewardId: reward.id,
      title: reward.title,
      partner: reward.partner,
      costPoints: reward.costPoints,
      createdAt: new Date().toISOString()
    };
    state.wallet.vouchers.unshift(voucher);
    this._write(state);

    return { voucher, wallet: state.wallet, status: 200 };
  }
}
