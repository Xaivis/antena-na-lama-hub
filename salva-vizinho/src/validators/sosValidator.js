import { VULNERABILITY_PROFILES } from '../config/salvaVizinhoData.js';

export function validateSosPayload(body) {
  const errors = [];
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Payload inválido.'], sanitized: null };
  }

  const { residentName, areaName, profileId, notes } = body;

  const cleanName = typeof residentName === 'string' ? residentName.trim() : '';
  if (cleanName.length < 2 || cleanName.length > 80) {
    errors.push('Informe o nome ou referência da família/morador.');
  }

  const cleanArea = typeof areaName === 'string' ? areaName.trim() : '';
  if (cleanArea.length < 2 || cleanArea.length > 120) {
    errors.push('Selecione o bairro ou área de risco.');
  }

  const cleanProfile = typeof profileId === 'string' && VULNERABILITY_PROFILES[profileId]
    ? profileId
    : null;
  if (!cleanProfile) {
    errors.push('Selecione um perfil de vulnerabilidade válido.');
  }

  const cleanNotes = typeof notes === 'string' ? notes.trim().slice(0, 300) : '';

  if (errors.length > 0) {
    return { valid: false, errors, sanitized: null };
  }

  return {
    valid: true,
    errors: [],
    sanitized: {
      residentName: cleanName,
      areaName: cleanArea,
      profileId: cleanProfile,
      notes: cleanNotes
    }
  };
}
