export const NEIGHBORHOODS = [
  { name: 'Canal do Arruda', canal: 'Canal do Arruda', lat: -8.0268, lng: -34.8925, basin: 'Bacia do Beberibe' },
  { name: 'Ibura', canal: 'Canal do Jordão / Tejipió', lat: -8.1172, lng: -34.9412, basin: 'Bacia do Tejipió' },
  { name: 'Coque', canal: 'Canal do Coque / Capibaribe', lat: -8.0695, lng: -34.8965, basin: 'Bacia do Capibaribe' },
  { name: 'Ilha de Deus', canal: 'Estuário do Pina', lat: -8.0846, lng: -34.9061, basin: 'Estuário do Pina' },
  { name: 'Torrões', canal: 'Canal do Cavoco', lat: -8.0628, lng: -34.9296, basin: 'Bacia do Capibaribe' },
  { name: 'Jardim São Paulo', canal: 'Rio Tejipió', lat: -8.0858, lng: -34.9389, basin: 'Bacia do Tejipió' },
  { name: 'Casa Amarela', canal: 'Canal do Vasco da Gama', lat: -8.0258, lng: -34.9182, basin: 'Bacia do Beberibe' },
  { name: 'Brasília Teimosa', canal: 'Bacia do Pina', lat: -8.0827, lng: -34.8819, basin: 'Estuário do Pina' },
  { name: 'Afogados', canal: 'Canal do ABC', lat: -8.0745, lng: -34.9082, basin: 'Bacia do Capibaribe' },
  { name: 'Peixinhos (Olinda)', canal: 'Rio Beberibe', lat: -8.0191, lng: -34.8698, basin: 'Bacia do Beberibe' }
];

export const MATERIALS = {
  pet: {
    id: 'pet',
    label: 'Garrafas PET',
    emoji: '🧴',
    unitWeightKg: 0.045,
    litersSavedPerUnit: 3.5,
    pointsPerUnit: 8
  },
  aluminio: {
    id: 'aluminio',
    label: 'Latinhas de Alumínio',
    emoji: '🥫',
    unitWeightKg: 0.015,
    litersSavedPerUnit: 1.8,
    pointsPerUnit: 10
  },
  plastico_rigido: {
    id: 'plastico_rigido',
    label: 'Plástico Rígido / Embalagens',
    emoji: '🪣',
    unitWeightKg: 0.12,
    litersSavedPerUnit: 5.0,
    pointsPerUnit: 12
  },
  papelao: {
    id: 'papelao',
    label: 'Papelão / Papel Seco',
    emoji: '📦',
    unitWeightKg: 0.35,
    litersSavedPerUnit: 4.0,
    pointsPerUnit: 6
  }
};

export const REWARDS_CATALOG = [
  {
    id: 'rw-feira-livre',
    title: 'Vale R$ 15 na Feira Livre do Bairro',
    partner: 'Feira do Arruda & Feira de Casa Amarela',
    costPoints: 120,
    emoji: '🥬',
    description: 'Troque EcoPontos por frutas, verduras e raízes frescas nas bancas parceiras.'
  },
  {
    id: 'rw-padaria',
    title: 'Kit Café da Manhã Comunitário',
    partner: 'Padarias Parceiras da RMR',
    costPoints: 80,
    emoji: '🥖',
    description: 'Vale pão fresquinho, bolo de rolo ou café na padaria cadastrada do seu bairro.'
  },
  {
    id: 'rw-cultura',
    title: 'Ingresso Oficina / Evento Cultural',
    partner: 'Movimento Pró-Criança & Coletivos Locais',
    costPoints: 60,
    emoji: '🥁',
    description: 'Acesso prioritário a oficinas de música, percussão manguebeat e tecnologia.'
  },
  {
    id: 'rw-acai',
    title: 'Copo de Açaí / Suco Natural',
    partner: 'Comércio Jovem do Bairro',
    costPoints: 50,
    emoji: '🥤',
    description: 'Recompensa rápida para engajar jovens na separação de PETs antes da chuva.'
  }
];
