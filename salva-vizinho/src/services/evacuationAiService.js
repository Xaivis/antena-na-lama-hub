import { RISK_AREAS, VULNERABILITY_PROFILES } from '../config/salvaVizinhoData.js';

export function buildFallbackEvacuationPlan(context, reason = 'no_api_key') {
  const profile = VULNERABILITY_PROFILES[context.profileId] || VULNERABILITY_PROFILES.idoso_acamado;
  const area = RISK_AREAS.find((a) => a.name === context.areaName) || RISK_AREAS[0];

  return {
    source: 'fallback',
    fallbackReason: reason,
    urgency: 'critica',
    estimatedDistanceMeters: area.distanceMeters,
    guardiansNeeded: profile.guardiansNeeded,
    recommendedShelter: area.shelter,
    guardianBriefing: `Acionamento urgente a ${area.distanceMeters}m (${context.areaName}): ${context.residentName} (${profile.label}). Leve lanterna e guarda-chuva; destino seguro: ${area.shelter}.`,
    checklist60s: profile.defaultChecklist,
    voiceScript: `Atenção ${context.residentName}. Seu pedido de ajuda foi enviado aos vizinhos guardiões a ${area.distanceMeters} metros. Em 60 segundos: ${profile.defaultChecklist.join(' ')} Destino seguro: ${area.shelter}.`
  };
}

export async function generateEvacuationPlan(context, options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.GEMINI_API_KEY;
  const model = options.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs || 10000;

  if (!apiKey || !apiKey.trim()) {
    return buildFallbackEvacuationPlan(context, 'no_api_key');
  }

  const profile = VULNERABILITY_PROFILES[context.profileId] || VULNERABILITY_PROFILES.idoso_acamado;
  const area = RISK_AREAS.find((a) => a.name === context.areaName) || RISK_AREAS[0];

  const prompt = [
    'Você é a IA orquestradora de evacuação emergencial do Salva-Vizinho IA (Recife/RMR).',
    `Morador: ${context.residentName} | Perfil: ${profile.label} | Local: ${context.areaName}.`,
    `Abrigo de referência: ${area.shelter} | Distância estimada até guardiões: ${area.distanceMeters}m.`,
    context.notes ? `Observação crítica da família: "${context.notes}".` : '',
    'Gere ESTRITAMENTE um JSON válido com as chaves:',
    '- "guardianBriefing": resumo curto e acionável (1-2 frases) para o vizinho voluntário que vai socorrer',
    '- "checklist60s": array com exatamente 4 instruções curtas e práticas de segurança para a família executar em 60 segundos',
    '- "voiceScript": texto calmo e claro em português para leitura em voz alta guiando a família.'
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
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
      })
    });

    if (!res.ok) {
      return buildFallbackEvacuationPlan(context, `http_${res.status}`);
    }

    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return buildFallbackEvacuationPlan(context, 'empty_candidates');
    }

    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed.checklist60s) || parsed.checklist60s.length < 2) {
      return buildFallbackEvacuationPlan(context, 'invalid_schema');
    }

    return {
      source: 'gemini',
      urgency: 'critica',
      estimatedDistanceMeters: area.distanceMeters,
      guardiansNeeded: profile.guardiansNeeded,
      recommendedShelter: area.shelter,
      guardianBriefing:
        typeof parsed.guardianBriefing === 'string' && parsed.guardianBriefing.trim()
          ? parsed.guardianBriefing.trim()
          : `Acionamento a ${area.distanceMeters}m: ${context.residentName} (${profile.label}).`,
      checklist60s: parsed.checklist60s.slice(0, 5).map(String),
      voiceScript:
        typeof parsed.voiceScript === 'string' && parsed.voiceScript.trim()
          ? parsed.voiceScript.trim()
          : parsed.checklist60s.join(' ')
    };
  } catch (err) {
    return buildFallbackEvacuationPlan(context, err?.name === 'AbortError' ? 'timeout' : 'error');
  } finally {
    clearTimeout(timer);
  }
}
