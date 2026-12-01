import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHubApp } from '../src/app.js';
import { checkAppHealth } from '../src/services/statusService.js';

describe('Hub Central Antena na Lama API', () => {
  let server;
  let baseUrl;

  before(async () => {
    const fakeFetch = async (url) => {
      if (url.includes(':3015')) {
        return { ok: true, json: async () => ({ status: 'ok', aiMode: 'gemini' }) };
      }
      throw new Error('offline');
    };

    const app = createHubApp({ fetchImpl: fakeFetch });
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
  });

  it('1. GET /api/hub/health deve retornar 200 OK', async () => {
    const res = await fetch(`${baseUrl}/api/hub/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'antena-na-lama-hub');
  });

  it('2. GET /api/hub/catalog deve retornar as 3 etapas do hackathon', async () => {
    const res = await fetch(`${baseUrl}/api/hub/catalog`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.stages.length, 3);
    assert.equal(body.summary.implemented, 5);
    assert.equal(body.summary.planned, 0);
    assert.equal(body.summary.total, 5);
  });

  it('3. Todas as 3 etapas devem conter os 5 apps ativos (100%)', async () => {
    const res = await fetch(`${baseUrl}/api/hub/catalog`);
    const { stages } = await res.json();

    const [etapa1, etapa2, etapa3] = stages;
    assert.deepEqual(
      etapa1.apps.map((a) => a.id),
      ['manguevivo', 'ecotroca']
    );
    assert.deepEqual(
      etapa2.apps.map((a) => a.id),
      ['salva-vizinho', 'corta-boato']
    );
    assert.deepEqual(
      etapa3.apps.map((a) => a.id),
      ['adote-recomeco']
    );
    assert.ok(etapa1.apps.every((a) => a.status === 'ativo'));
    assert.ok(etapa2.apps.every((a) => a.status === 'ativo'));
    assert.ok(etapa3.apps.every((a) => a.status === 'ativo'));
  });

  it('4. checkAppHealth deve reportar online=false sem lançar erro quando app estiver offline', async () => {
    const failingFetch = async () => {
      throw new Error('ECONNREFUSED');
    };
    const health = await checkAppHealth(3999, { fetchImpl: failingFetch });
    assert.equal(health.online, false);
    assert.equal(health.aiMode, null);
  });
});
