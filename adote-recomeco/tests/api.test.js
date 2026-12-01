import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../src/app.js';

const IMG_LIVE = 'data:image/jpeg;base64,LIVE_CAPTURE_UNIQUE_TOKEN_RECIFE_2026_001';
const IMG_GALLERY = 'data:image/jpeg;base64,OLD_GALLERY_PHOTO_2022_RECIFE';

describe('Adote um Recomeço Verificado API & Motor Antifraude', () => {
  let server;
  let baseUrl;
  let tempDir;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'adote-test-'));
    const app = createApp({ dataFilePath: path.join(tempDir, 'donations.json'), aiMode: 'fallback' });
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
    assert.equal(body.service, 'adote-recomeco-api');
  });

  it('2. POST /api/requests deve BLOQUEAR foto da galeria (422 GALLERY_BLOCKED)', async () => {
    const res = await fetch(`${baseUrl}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        familyName: 'Teste Golpe',
        neighborhood: 'Coque / Joana Bezerra',
        imageBase64: IMG_GALLERY,
        captureSource: 'gallery'
      })
    });
    const body = await res.json();
    assert.equal(res.status, 422);
    assert.equal(body.blocked, true);
    assert.equal(body.code, 'GALLERY_BLOCKED');
  });

  it('3. POST /api/requests deve BLOQUEAR pedido fora da mancha da cheia (422 OUTSIDE_FLOOD_ZONE)', async () => {
    const res = await fetch(`${baseUrl}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        familyName: 'Teste Fora Mancha',
        neighborhood: 'Área Seca (Sem Registro de Cheia nas 48h — Teste Antifraude)',
        imageBase64: IMG_LIVE,
        captureSource: 'live_camera'
      })
    });
    const body = await res.json();
    assert.equal(res.status, 422);
    assert.equal(body.code, 'OUTSIDE_FLOOD_ZONE');
  });

  it('4. POST /api/requests deve APROVAR captura ao vivo na mancha da cheia e BLOQUEAR reenvio da mesma imagem', async () => {
    const okRes = await fetch(`${baseUrl}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        familyName: 'Família Real Coque',
        neighborhood: 'Coque / Joana Bezerra',
        imageBase64: IMG_LIVE,
        captureSource: 'live_camera',
        itemHint: 'colchao'
      })
    });
    const okBody = await okRes.json();
    assert.equal(okRes.status, 201);
    assert.match(okBody.request.audit.seal, /Cheia Atual Verificada/);
    assert.match(okBody.request.audit.matchedOng, /Movimento Pró-Criança/);

    // Reenvio da mesma foto deve ser bloqueado por hash reciclado!
    const dupRes = await fetch(`${baseUrl}/api/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        familyName: 'Outro Cadastro',
        neighborhood: 'Coque / Joana Bezerra',
        imageBase64: IMG_LIVE,
        captureSource: 'live_camera'
      })
    });
    const dupBody = await dupRes.json();
    assert.equal(dupRes.status, 422);
    assert.equal(dupBody.code, 'RECYCLED_IMAGE');
  });

  it('5. Fluxo completo de ONG/Doador (adopt -> deliver) deve fechar o ciclo', async () => {
    const listBody = await (await fetch(`${baseUrl}/api/requests`)).json();
    const target = listBody.requests.find((r) => r.status === 'verificado');
    assert.ok(target);

    const adoptRes = await fetch(`${baseUrl}/api/requests/${target.id}/adopt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ donorName: 'Doador Palco' })
    });
    assert.equal((await adoptRes.json()).request.status, 'em_atendimento');

    const deliverRes = await fetch(`${baseUrl}/api/requests/${target.id}/deliver`, { method: 'POST' });
    assert.equal((await deliverRes.json()).request.status, 'entregue');
  });
});
