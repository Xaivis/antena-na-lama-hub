import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';
import { generateEvacuationPlan } from '../src/services/evacuationAiService.js';

describe('Salva-Vizinho IA API & Evacuation AI', () => {
  let server;
  let baseUrl;
  let tempDir;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'salvavizinho-test-'));
    const app = createApp({ dataFilePath: path.join(tempDir, 'alerts.json'), aiMode: 'fallback' });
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
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'salva-vizinho-api');
  });

  it('2. POST /api/sos deve rejeitar payload inválido (400)', async () => {
    const res = await fetch(`${baseUrl}/api/sos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ residentName: '', areaName: '', profileId: 'invalido' })
    });
    assert.equal(res.status, 400);
  });

  it('3. POST /api/sos deve criar alerta e gerar checklist de 60s + aceitar e concluir evacuação', async () => {
    const sosRes = await fetch(`${baseUrl}/api/sos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        residentName: 'Dona Joana',
        areaName: 'Ibura (UR-2 / Barreira)',
        profileId: 'idoso_acamado'
      })
    });
    const sosBody = await sosRes.json();
    assert.equal(sosRes.status, 201);
    assert.ok(sosBody.alert.plan.checklist60s.length >= 3);

    const acceptRes = await fetch(`${baseUrl}/api/alerts/${sosBody.alert.id}/accept`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guardianName: 'Lucas Guardião' })
    });
    assert.equal((await acceptRes.json()).alert.status, 'em_atendimento');

    const completeRes = await fetch(`${baseUrl}/api/alerts/${sosBody.alert.id}/complete`, { method: 'POST' });
    assert.equal((await completeRes.json()).alert.status, 'seguro');
  });

  it('4. generateEvacuationPlan deve fazer fallback seguro quando Gemini falhar', async () => {
    const brokenFetch = async () => ({ ok: false, status: 503 });
    const plan = await generateEvacuationPlan(
      { residentName: 'Seu José', areaName: 'Canal do Arruda', profileId: 'cadeirante' },
      { apiKey: 'fake-key', fetchImpl: brokenFetch }
    );
    assert.equal(plan.source, 'fallback');
    assert.ok(plan.checklist60s.length >= 3);
  });
});
