import { OFFICIAL_BULLETIN } from '../config/officialBulletin.js';

const VERDICT_META = {
  confirmado: {
    verdict: 'confirmado',
    badge: '🟢 CONFIRMADO AGORA',
    title: 'Informação compatível com os dados oficiais de hoje'
  },
  antigo: {
    verdict: 'antigo',
    badge: '🟡 MÍDIA ANTIGA / FORA DE CONTEXTO',
    title: 'Conteúdo reciclado de enchentes passadas'
  },
  falso: {
    verdict: 'falso',
    badge: '🔴 BOATO FALSO',
    title: 'Alerta falso — contradiz os órgãos oficiais do Recife'
  }
};

function buildShareText(verdictKey, explanation, guidance) {
  const meta = VERDICT_META[verdictKey];
  return (
    `*CORTA-BOATO CLIMÁTICO · RECIFE*\n` +
    `${meta.badge}\n\n` +
    `${explanation}\n\n` +
    `✅ Orientação: ${guidance}\n` +
    `📡 Fontes: APAC / Defesa Civil do Recife (0800 081 3400) / CTTU`
  );
}

export function buildFallbackVerification({ text = '', mediaType }, reason = 'no_api_key') {
  const norm = text.toLowerCase();
  let verdictKey = 'antigo';
  let explanation =
    'Não há registro oficial correspondente a essa cena no boletim de hoje (42mm em 24h pela APAC). Imagens sem data ou encaminhadas muitas vezes são de temporais antigos.';
  let guidance =
    'Não repasse sem confirmar nos canais oficiais da Defesa Civil (0800 081 3400) e da APAC.';

  if (/caiu|rompeu|estourou|barragem|tsunami|desabou|ponte.*caiu|tapacur[aá].*estourou/.test(norm)) {
    verdictKey = 'falso';
    explanation =
      'BOATO DESMENTIDO: Tanto as pontes sobre o Capibaribe/Beberibe quanto as barragens de Tapacurá e Botafogo operam normalmente hoje segundo a CTTU e a APAC.';
    guidance =
      'Acalme o grupo do bairro, não compartilhe esse áudio/texto e consulte apenas a Defesa Civil (0800 081 3400).';
  } else if (/2022|2023|antig|reciclad|monte verde|data cortada/.test(norm)) {
    verdictKey = 'antigo';
    explanation =
      'MÍDIA FORA DE CONTEXTO: O relato corresponde a registros antigos de enchentes passadas (como maio de 2022) sendo recirculados como se fossem de hoje.';
    guidance =
      'Avise no grupo que o vídeo/foto é antigo para evitar pânico e travamento desnecessário das vias.';
  } else if (/mascarenhas|imbiribeira|arruda|42mm|chuva moderada|mar[eé]/.test(norm)) {
    verdictKey = 'confirmado';
    explanation =
      'CONFIRMADO HOJE: O boletim oficial da APAC (42mm em 24h) e da CTTU confirma pontos isolados de acúmulo na Av. Mascarenhas de Moraes (Imbiribeira) e trecho do Canal do Arruda.';
    guidance =
      'Evite trafegar por vias alagadas, acompanhe a maré alta das 16h40 e siga rotas alternativas seguras.';
  }

  const meta = VERDICT_META[verdictKey];
  return {
    source: 'fallback',
    fallbackReason: reason,
    mediaType,
    confidence: 0.82,
    ...meta,
    explanation,
    guidance,
    officialEvidence: OFFICIAL_BULLETIN.infrastructureStatus[verdictKey === 'confirmado' ? 2 : 0],
    whatsappShareText: buildShareText(verdictKey, explanation, guidance)
  };
}

export async function verifyClaimWithAI(context, options = {}) {
  const apiKey = options.apiKey !== undefined ? options.apiKey : process.env.GEMINI_API_KEY;
  const model = options.model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const timeoutMs = options.timeoutMs || 12000;

  if (!apiKey || !apiKey.trim()) {
    return buildFallbackVerification(context, 'no_api_key');
  }

  const prompt = [
    'Você é a IA verificadora do Corta-Boato Climático (Recife/RMR).',
    'Compare a mensagem/imagem enviada por um morador com o BOLETIM OFICIAL DE HOJE:',
    `- Chuva APAC: ${OFFICIAL_BULLETIN.rainStatus.accumulated24h} (${OFFICIAL_BULLETIN.rainStatus.level})`,
    `- Maré: ${OFFICIAL_BULLETIN.tideStatus.nextHighTide}`,
    `- Infraestrutura oficial: ${OFFICIAL_BULLETIN.infrastructureStatus.join(' | ')}`,
    context.text ? `Relato recebido no WhatsApp: "${context.text}"` : 'O usuário enviou uma imagem/print para verificação.',
    'Retorne ESTRITAMENTE um JSON válido com as chaves:',
    '- "verdict": exatamente uma de ["confirmado", "antigo", "falso"]',
    '- "confidence": número de 0 a 1',
    '- "explanation": explicação clara e direta em 1-2 frases confrontando o boato com o boletim oficial',
    '- "guidance": orientação prática e calma para o morador compartilhar no grupo do bairro.'
  ].join('\n');

  const parts = [{ text: prompt }];
  if (context.imageBase64) {
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(context.imageBase64);
    parts.push({
      inline_data: {
        mime_type: match ? match[1] : 'image/jpeg',
        data: match ? match[2] : context.imageBase64
      }
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

  try {
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.15 }
      })
    });

    if (!res.ok) return buildFallbackVerification(context, `http_${res.status}`);
    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return buildFallbackVerification(context, 'empty_candidates');

    const parsed = JSON.parse(rawText);
    const verdictKey = VERDICT_META[parsed.verdict] ? parsed.verdict : 'antigo';
    const meta = VERDICT_META[verdictKey];
    const explanation =
      typeof parsed.explanation === 'string' && parsed.explanation.trim().length > 10
        ? parsed.explanation.trim()
        : buildFallbackVerification(context, 'partial').explanation;
    const guidance =
      typeof parsed.guidance === 'string' && parsed.guidance.trim().length > 10
        ? parsed.guidance.trim()
        : 'Confirme sempre nos canais oficiais da Defesa Civil (0800 081 3400).';

    return {
      source: 'gemini',
      mediaType: context.mediaType,
      confidence: Number.isFinite(Number(parsed.confidence)) ? Number(Number(parsed.confidence).toFixed(2)) : 0.9,
      ...meta,
      explanation,
      guidance,
      officialEvidence: OFFICIAL_BULLETIN.rainStatus.accumulated24h,
      whatsappShareText: buildShareText(verdictKey, explanation, guidance)
    };
  } catch (err) {
    return buildFallbackVerification(context, err?.name === 'AbortError' ? 'timeout' : 'error');
  } finally {
    clearTimeout(timer);
  }
}
