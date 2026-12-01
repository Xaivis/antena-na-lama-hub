import { MATERIALS, NEIGHBORHOODS } from '../config/ecotrocaData.js';

function extractBase64Parts(imageBase64) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(imageBase64);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: 'image/jpeg', data: imageBase64 };
}

export function computeHydraulicImpact(itemsMap, neighborhood) {
  const breakdown = [];
  let totalItems = 0;
  let estimatedWeightKg = 0;
  let litersSaved = 0;
  let ecoPoints = 0;

  for (const [key, meta] of Object.entries(MATERIALS)) {
    const rawCount = Number(itemsMap?.[key]) || 0;
    const count = Math.max(0, Math.min(500, Math.round(rawCount)));
    if (count > 0) {
      totalItems += count;
      estimatedWeightKg += count * meta.unitWeightKg;
      litersSaved += count * meta.litersSavedPerUnit;
      ecoPoints += count * meta.pointsPerUnit;
      breakdown.push({
        material: key,
        label: meta.label,
        emoji: meta.emoji,
        count
      });
    }
  }

  if (totalItems === 0) {
    // Garante mínimo coerente caso a IA retorne zeros
    const fallbackMeta = MATERIALS.pet;
    totalItems = 6;
    estimatedWeightKg = 6 * fallbackMeta.unitWeightKg;
    litersSaved = 6 * fallbackMeta.litersSavedPerUnit;
    ecoPoints = 6 * fallbackMeta.pointsPerUnit;
    breakdown.push({
      material: 'pet',
      label: fallbackMeta.label,
      emoji: fallbackMeta.emoji,
      count: 6
    });
  }

  const weightRounded = Number(estimatedWeightKg.toFixed(2));
  const litersRounded = Math.round(litersSaved);
  const drainsProtected = Number((totalItems / 18).toFixed(1));
  const nb = NEIGHBORHOODS.find((n) => n.name === neighborhood);
  const canalName = nb?.canal || `canal de ${neighborhood}`;

  const headline =
    drainsProtected >= 1
      ? `Esses ${totalItems} itens evitam o entupimento de ~${drainsProtected} boca(s) de lobo e preservam ${litersRounded}L de vazão no ${canalName}!`
      : `Esses ${totalItems} itens salvam ${litersRounded}L de escoamento livre no ${canalName} antes da próxima chuva!`;

  return {
    breakdown,
    totalItems,
    estimatedWeightKg: weightRounded,
    litersSaved: litersRounded,
    drainsProtected,
    ecoPoints,
    headline
  };
}

export function buildFallbackRecyclablesAnalysis(context, reason = 'no_api_key') {
  const hint = context.materialHint || 'pet';
  const counts = { pet: 0, aluminio: 0, plastico_rigido: 0, papelao: 0 };

  if (hint === 'pet') {
    counts.pet = 8;
    counts.aluminio = 4;
  } else if (hint === 'aluminio') {
    counts.aluminio = 12;
    counts.pet = 3;
  } else if (hint === 'plastico_rigido') {
    counts.plastico_rigido = 5;
    counts.pet = 4;
  } else if (hint === 'papelao') {
    counts.papelao = 4;
    counts.pet = 3;
  }

  const impact = computeHydraulicImpact(counts, context.neighborhood);

  return {
    source: 'fallback',
    fallbackReason: reason,
    confidence: 0.78,
    summary: `Lote identificado com ${impact.totalItems} recicláveis (~${impact.estimatedWeightKg} kg) prontos para coleta solidária em ${context.neighborhood}.`,
    ...impact
  };
}

export async function analyzeRecyclablesWithAI(context, options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.GEMINI_API_KEY;
  const model = options.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs || 12000;

  if (!apiKey || !apiKey.trim()) {
    return buildFallbackRecyclablesAnalysis(context, 'no_api_key');
  }

  const { mimeType, data } = extractBase64Parts(context.imageBase64);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  const prompt = [
    'Você é a IA de visão computacional do EcoTroca nos Canais (Recife/RMR).',
    `Bairro do morador: ${context.neighborhood}.`,
    context.materialHint ? `Material predominante informado: ${context.materialHint}.` : '',
    context.notes ? `Observação: "${context.notes}".` : '',
    'Conte os materiais recicláveis visíveis na foto e retorne ESTRITAMENTE um JSON válido com as chaves:',
    '- "items": objeto com inteiros {"pet": number, "aluminio": number, "plastico_rigido": number, "papelao": number}',
    '- "confidence": número entre 0 e 1',
    '- "summary": resumo curto em português explicando o lote identificado e sua utilidade para reciclagem.'
  ]
    .filter(Boolean)
    .join('\n');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data } }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2
        }
      })
    });

    if (!response.ok) {
      return buildFallbackRecyclablesAnalysis(context, `http_${response.status}`);
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return buildFallbackRecyclablesAnalysis(context, 'empty_candidates');
    }

    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed.items !== 'object') {
      return buildFallbackRecyclablesAnalysis(context, 'invalid_schema');
    }

    const impact = computeHydraulicImpact(parsed.items, context.neighborhood);
    const confidenceNum = Number(parsed.confidence);
    const confidence = Number.isFinite(confidenceNum)
      ? Math.max(0.1, Math.min(1, Number(confidenceNum.toFixed(2))))
      : 0.88;

    return {
      source: 'gemini',
      confidence,
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim().length > 8
          ? parsed.summary.trim()
          : `Lote validado pela IA com ${impact.totalItems} recicláveis (~${impact.estimatedWeightKg} kg).`,
      ...impact
    };
  } catch (err) {
    const reason = err?.name === 'AbortError' ? 'timeout' : 'network_or_parse_error';
    return buildFallbackRecyclablesAnalysis(context, reason);
  } finally {
    clearTimeout(timer);
  }
}
