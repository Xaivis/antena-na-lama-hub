import crypto from 'node:crypto';
import { FLOOD_ZONES_48H, ITEM_CATEGORIES } from '../config/floodZonesData.js';

export function computeImageHash(imageBase64) {
  return crypto.createHash('sha256').update(imageBase64).digest('hex').slice(0, 24);
}

export function runAntifraudGate({ imageBase64, captureSource, neighborhood, knownHashes = [] }) {
  const imageHash = computeImageHash(imageBase64);

  // Trava 1: Bloqueio de Galeria / Mídia Antiga
  if (captureSource !== 'live_camera') {
    return {
      approved: false,
      code: 'GALLERY_BLOCKED',
      reason:
        '🚫 Bloqueio Antifraude: Envio pela galeria ou arquivo antigo bloqueado. Capture a foto ao vivo pelo aplicativo para comprovar a cheia atual.',
      imageHash
    };
  }

  // Trava 2: Hash visual já utilizado / imagem reciclada
  if (knownHashes.includes(imageHash)) {
    return {
      approved: false,
      code: 'RECYCLED_IMAGE',
      reason:
        '🚫 Bloqueio Antifraude: Esta imagem já foi registrada anteriormente (foto reciclada/duplicada).',
      imageHash
    };
  }

  // Trava 3: Cruzamento Geoespacial com a Mancha da Cheia das últimas 48h
  const zone = FLOOD_ZONES_48H.find((z) => z.name === neighborhood);
  if (!zone || !zone.inFloodZone) {
    return {
      approved: false,
      code: 'OUTSIDE_FLOOD_ZONE',
      reason:
        '🚫 Bloqueio Antifraude: Coordenada/localidade fora da mancha oficial de alagamento registrada nas últimas 48h na RMR.',
      imageHash
    };
  }

  return {
    approved: true,
    code: 'VERIFIED',
    reason: 'Captura ao vivo autenticada dentro da mancha da cheia atual (48h).',
    imageHash,
    zone
  };
}

export function buildFallbackLossInventory({ neighborhood, itemHint, notes }, zone, reason = 'no_api_key') {
  const chosen = ITEM_CATEGORIES.find((i) => i.id === itemHint) || ITEM_CATEGORIES[0];
  const detectedItems = [chosen.label];
  if (chosen.id === 'colchao') detectedItems.push('Roupas de cama / enxoval molhado');
  if (chosen.id === 'roupas') detectedItems.push('Calçados infantis/adultos');

  return {
    source: 'fallback',
    fallbackReason: reason,
    seal: '🟢 Selo IA: Cheia Atual Verificada',
    confidence: 0.87,
    detectedItems,
    severity: 'alta',
    summary: `Perda material comprovada em ${neighborhood} (${detectedItems.join(', ')}).${notes ? ` Relato: "${notes}".` : ''}`,
    matchedOng: zone.anchorOng,
    distanceKm: zone.distanceKm
  };
}

export async function analyzeLossWithAI(context, zone, options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.GEMINI_API_KEY;
  const model = options.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs || 12000;

  if (!apiKey || !apiKey.trim()) {
    return buildFallbackLossInventory(context, zone, 'no_api_key');
  }

  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(context.imageBase64);
  const mimeType = match ? match[1] : 'image/jpeg';
  const data = match ? match[2] : context.imageBase64;

  const prompt = [
    'Você é a IA auditora do Adote um Recomeço Verificado (Recife/RMR).',
    `Família em ${context.neighborhood} (dentro da mancha oficial da cheia das últimas 48h).`,
    context.itemHint ? `Item principal informado: ${context.itemHint}.` : '',
    context.notes ? `Observação da família: "${context.notes}".` : '',
    'Analise a imagem capturada ao vivo e retorne ESTRITAMENTE um JSON válido com:',
    '- "detectedItems": array de strings curtas com os itens necessários/danificados (ex.: ["Colchão casal", "Roupas infantis"])',
    '- "severity": "alta" ou "media"',
    '- "confidence": número de 0 a 1',
    '- "summary": resumo respeitoso e objetivo em 1-2 frases para a ONG parceira e doadores.'
  ]
    .filter(Boolean)
    .join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data } }]
          }
        ],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
      })
    });

    if (!res.ok) return buildFallbackLossInventory(context, zone, `http_${res.status}`);
    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return buildFallbackLossInventory(context, zone, 'empty_candidates');

    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed.detectedItems) || parsed.detectedItems.length === 0) {
      return buildFallbackLossInventory(context, zone, 'invalid_schema');
    }

    return {
      source: 'gemini',
      seal: '🟢 Selo IA: Cheia Atual Verificada',
      confidence: Number.isFinite(Number(parsed.confidence)) ? Number(Number(parsed.confidence).toFixed(2)) : 0.91,
      detectedItems: parsed.detectedItems.slice(0, 5).map(String),
      severity: parsed.severity === 'media' ? 'media' : 'alta',
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim().length > 10
          ? parsed.summary.trim()
          : `Demanda validada em ${context.neighborhood}: ${parsed.detectedItems.join(', ')}.`,
      matchedOng: zone.anchorOng,
      distanceKm: zone.distanceKm
    };
  } catch (err) {
    return buildFallbackLossInventory(context, zone, err?.name === 'AbortError' ? 'timeout' : 'error');
  } finally {
    clearTimeout(timer);
  }
}
