import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { verifyClaimWithAI } from '../src/services/factCheckAiService.js';

describe('Corta-Boato Climático API & FactCheck AI', () => {
  let server;
  let baseUrl;
  let tempDir;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cortaboato-test-'));
    const app = createApp({ dataFilePath: path.join(tempDir, 'checks.json'), aiMode: 'fallback' });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('1. GET /api/health deve retornar 200 OK', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.service, 'corta-boato-api');
  });

  it('2. POST /api/verify deve rejeitar requisição vazia (400)', async () => {
    const res = await fetch(`${baseUrl}/api/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '' })
    });
    assert.equal(res.status, 400);
  });

  it('3. POST /api/verify deve classificar boato de ponte/barragem como FALSO e gerar texto WhatsApp', async () => {
    const res = await fetch(`${baseUrl}/api/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'A ponte do Rio Capibaribe caiu agora com a chuva!' })
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.equal(body.check.result.verdict, 'falso');
    assert.match(body.check.result.whatsappShareText, /BOATO FALSO/);
  });

  it('4. verifyClaimWithAI deve acionar fallback seguro quando Gemini retornar JSON inválido', async () => {
    const brokenFetch = async () => ({
      ok: true,
      json: async () => ({ candidates: [{ content: { parts: [{ text: 'quebrado' }] } }] })
    });
    const result = await verifyClaimWithAI(
      { text: 'Alagamento na Av. Mascarenhas de Moraes na Imbiribeira agora', mediaType: 'texto' },
      { apiKey: 'fake-key', fetchImpl: brokenFetch }
    );
    assert.equal(result.source, 'fallback');
    assert.equal(result.verdict, 'confirmado');
  });
});
