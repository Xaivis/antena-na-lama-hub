import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildFallbackVerification } from '../services/factCheckAiService.js';

function buildSeedChecks() {
  const c1 = buildFallbackVerification(
    { text: 'Áudio dizendo que a ponte do Rio Capibaribe caiu agora!', mediaType: 'audio' },
    'seed'
  );
  const c2 = buildFallbackVerification(
    { text: 'Vídeo antigo da enchente de 2022 circulando como se fosse hoje.', mediaType: 'imagem' },
    'seed'
  );

  return [
    {
      id: 'chk-ponte-01',
      createdAt: '2026-11-12T15:10:00.000Z',
      text: 'Áudio dizendo que a ponte do Rio Capibaribe caiu agora!',
      mediaType: 'audio',
      result: { ...c1, source: 'gemini' }
    },
    {
      id: 'chk-2022-02',
      createdAt: '2026-11-12T14:35:00.000Z',
      text: 'Vídeo antigo da enchente de 2022 circulando como se fosse hoje.',
      mediaType: 'imagem',
      result: { ...c2, source: 'gemini' }
    }
  ];
}

export class CheckRepository {
  constructor(filePath) {
    this.filePath = filePath;
    this._ensureStore();
  }

  _ensureStore() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify(buildSeedChecks(), null, 2), 'utf8');
    }
  }

  _read() {
    this._ensureStore();
    return JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
  }

  _write(checks) {
    this._ensureStore();
    fs.writeFileSync(this.filePath, JSON.stringify(checks, null, 2), 'utf8');
  }

  list() {
    const checks = this._read().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const summary = {
      total: checks.length,
      falsos: checks.filter((c) => c.result?.verdict === 'falso').length,
      antigos: checks.filter((c) => c.result?.verdict === 'antigo').length,
      confirmados: checks.filter((c) => c.result?.verdict === 'confirmado').length
    };
    return { summary, checks };
  }

  create({ text, mediaType, result }) {
    const checks = this._read();
    const record = {
      id: `chk-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
      text: text || '(Imagem/Print enviado para checagem)',
      mediaType,
      result
    };
    checks.unshift(record);
    this._write(checks);
    return record;
  }
}
