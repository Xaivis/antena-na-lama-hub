import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { analyzeRecyclablesWithAI } from '../src/services/recyclablesAiService.js';

const SAMPLE_IMAGE = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';

describe('EcoTroca nos Canais API & Recyclables Vision AI', () => {
  let server;
  let baseUrl;
  let tempDir;
  let dataFile;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecotroca-test-'));
    dataFile = path.join(tempDir, 'ecotroca.json');

    const app = createApp({ dataFilePath: dataFile, aiMode: 'fallback' });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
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
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'ecotroca-api');
  });

  it('2. POST /api/collections deve rejeitar payload inválido (400)', async () => {
    const res = await fetch(`${baseUrl}/api/collections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: '', neighborhood: '', lat: 999, lng: -34.9 })
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.ok(Array.isArray(body.details));
    assert.ok(body.details.length >= 2);
  });

  it('3. POST /api/collections deve contar recicláveis, calcular impacto hidráulico e creditar EcoPontos', async () => {
    const beforeDash = await (await fetch(`${baseUrl}/api/dashboard`)).json();
    const beforeBalance = beforeDash.wallet.balancePoints;

    const res = await fetch(`${baseUrl}/api/collections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: SAMPLE_IMAGE,
        neighborhood: 'Canal do Arruda',
        lat: -8.0268,
        lng: -34.8925,
        materialHint: 'pet',
        residentName: 'Teste Palco'
      })
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.ok(body.collection.id.startsWith('eco-'));
    assert.ok(body.collection.analysis.totalItems > 0);
    assert.ok(body.collection.analysis.litersSaved > 0);
    assert.ok(body.collection.analysis.ecoPoints > 0);
    assert.equal(body.wallet.balancePoints, beforeBalance + body.collection.analysis.ecoPoints);
  });

  it('4. Recyclables AI Service deve fazer fallback seguro quando a API Gemini retornar JSON inválido', async () => {
    const brokenFetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'nao-e-json' }] } }]
      })
    });

    const result = await analyzeRecyclablesWithAI(
      {
        imageBase64: SAMPLE_IMAGE,
        neighborhood: 'Coque',
        materialHint: 'aluminio'
      },
      { apiKey: 'fake-key', fetchImpl: brokenFetch }
    );

    assert.equal(result.source, 'fallback');
    assert.ok(result.totalItems >= 12);
    assert.ok(result.litersSaved > 0);
    assert.match(result.headline, /Canal do Coque/);
  });

  it('5. Fluxo completo de colaborador (aceitar/concluir) e resgate de recompensa com voucher', async () => {
    const dash = await (await fetch(`${baseUrl}/api/dashboard`)).json();
    const pending = dash.collections.find((c) => c.status === 'pendente');
    assert.ok(pending);

    const acceptRes = await fetch(`${baseUrl}/api/collections/${pending.id}/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collectorName: 'Coop. Teste' })
    });
    const acceptBody = await acceptRes.json();
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptBody.collection.status, 'em_rota');

    const completeRes = await fetch(`${baseUrl}/api/collections/${pending.id}/complete`, {
      method: 'POST'
    });
    const completeBody = await completeRes.json();
    assert.equal(completeRes.status, 200);
    assert.equal(completeBody.collection.status, 'coletado');

    const redeemRes = await fetch(`${baseUrl}/api/rewards/rw-acai/redeem`, { method: 'POST' });
    const redeemBody = await redeemRes.json();
    assert.equal(redeemRes.status, 200);
    assert.match(redeemBody.voucher.code, /^ECO-/);
  });
});
