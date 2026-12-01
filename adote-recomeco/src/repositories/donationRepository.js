import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function buildSeedData() {
  return {
    blockedFrauds: 3,
    knownHashes: ['seed-hash-antigo-2022'],
    requests: [
      {
        id: 'rec-coque-01',
        createdAt: '2026-11-12T16:10:00.000Z',
        familyName: 'Família Silva (3 pessoas)',
        neighborhood: 'Coque / Joana Bezerra',
        status: 'verificado',
        donorName: null,
        notes: 'Água atingiu 60cm na sala e molhou os dois colchões.',
        imageHash: 'seed-live-coque-01',
        audit: {
          source: 'gemini',
          seal: '🟢 Selo IA: Cheia Atual Verificada',
          confidence: 0.94,
          detectedItems: ['2 Colchões', 'Roupas infantis', 'Cesta Básica'],
          severity: 'alta',
          summary: 'Perda comprovada por captura ao vivo na mancha de cheia do Coque; família priorizada para kit dormitório.',
          matchedOng: 'Movimento Pró-Criança · Unidade Coelhos',
          distanceKm: 0.9
        }
      },
      {
        id: 'rec-arruda-02',
        createdAt: '2026-11-12T13:20:00.000Z',
        familyName: 'Dona Lúcia (Canal do Arruda)',
        neighborhood: 'Canal do Arruda',
        status: 'entregue',
        donorName: 'Empresa Parceira REC’n’Play + Igreja do Arruda',
        notes: 'Entrega confirmada com foto na porta da residência.',
        imageHash: 'seed-live-arruda-02',
        audit: {
          source: 'gemini',
          seal: '🟢 Selo IA: Cheia Atual Verificada',
          confidence: 0.92,
          detectedItems: ['1 Colchão casal', 'Kit Higiene e Cesta Básica'],
          severity: 'alta',
          summary: 'Pedido auditado e ciclo encerrado com comprovante de entrega via ONG local.',
          matchedOng: 'Centro Comunitário e Igreja Solidária do Arruda',
          distanceKm: 0.7
        }
      }
    ]
  };
}

export class DonationRepository {
  constructor(filePath) {
    this.filePath = filePath;
    this._ensureStore();
  }

  _ensureStore() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(buildSeedData(), null, 2), 'utf8');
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

  getKnownHashes() {
    return this._read().knownHashes || [];
  }

  recordBlockedFraud() {
    const state = this._read();
    state.blockedFrauds = (state.blockedFrauds || 0) + 1;
    this._write(state);
    return state.blockedFrauds;
  }

  list() {
    const state = this._read();
    const requests = [...state.requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const summary = {
      total: requests.length,
      verificados: requests.filter((r) => r.status === 'verificado').length,
      emAtendimento: requests.filter((r) => r.status === 'em_atendimento').length,
      entregues: requests.filter((r) => r.status === 'entregue').length,
      blockedFrauds: state.blockedFrauds || 0
    };
    return { summary, requests };
  }

  create({ familyName, neighborhood, notes, imageHash, audit }) {
    const state = this._read();
    const record = {
      id: `rec-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      familyName,
      neighborhood,
      status: 'verificado',
      donorName: null,
      notes: notes || '',
      imageHash,
      audit
    };
    state.requests.unshift(record);
    state.knownHashes.push(imageHash);
    this._write(state);
    return record;
  }

  adopt(id, donorName = 'Doador Solidário via Movimento Pró-Criança') {
    const state = this._read();
    const target = state.requests.find((r) => r.id === id);
    if (!target) return null;
    target.status = 'em_atendimento';
    target.donorName = donorName;
    this._write(state);
    return target;
  }

  deliver(id) {
    const state = this._read();
    const target = state.requests.find((r) => r.id === id);
    if (!target) return null;
    target.status = 'entregue';
    this._write(state);
    return target;
  }
}
