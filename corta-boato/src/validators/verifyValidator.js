export function validateVerifyPayload(body) {
  const errors = [];
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Payload inválido.'], sanitized: null };
  }

  const cleanText = typeof body.text === 'string' ? body.text.trim().slice(0, 1200) : '';
  const cleanImage = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const cleanType = ['texto', 'audio', 'imagem'].includes(body.mediaType) ? body.mediaType : 'texto';

  if (cleanText.length < 5 && cleanImage.length < 30) {
    errors.push('Envie um texto/transcrição de áudio (mín. 5 caracteres) ou uma foto/print para verificação.');
  }

  if (errors.length > 0) {
    return { valid: false, errors, sanitized: null };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      text: cleanText,
      imageBase64: cleanImage || null,
      mediaType: cleanImage ? 'imagem' : cleanType
    }
  };
}
