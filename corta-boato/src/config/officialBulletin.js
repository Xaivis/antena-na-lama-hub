export const OFFICIAL_BULLETIN = {
  updatedAt: 'Atualizado hoje · Integração APAC / Defesa Civil / CTTU / Marinha',
  city: 'Região Metropolitana do Recife (RMR)',
  rainStatus: {
    level: 'Atenção (Amarelo)',
    accumulated24h: '42 mm em 24h (APAC)',
    summary: 'Chuva moderada intermitente com pontos isolados de acúmulo em vias baixas.'
  },
  tideStatus: {
    nextHighTide: '2,1m às 16h40 (Tábua de Marés · Porto do Recife)',
    risk: 'Maré moderada — sem previsão de ressaca extrema hoje.'
  },
  infrastructureStatus: [
    'Pontes sobre o Rio Capibaribe e Beberibe: TODAS estruturalmente íntegras e liberadas pela CTTU.',
    'Barragens de Tapacurá e Botafogo: operando em nível normal e monitoradas pela APAC (sem rompimento).',
    'Pontos reais de alagamento confirmados hoje: Av. Mascarenhas de Moraes (Imbiribeira) e trecho do Canal do Arruda.'
  ],
  officialChannels: [
    'Defesa Civil do Recife: 0800 081 3400',
    'APAC Pernambuco: apac.pe.gov.br',
    'CTTU Recife (Trânsito): 0800 081 1078'
  ]
};

export const DEMO_CASES = [
  {
    id: 'demo-boato-ponte',
    label: '🔴 Boato: Ponte do Capibaribe caiu!',
    text: 'URGENTE REPASSEM!! Acabaram de mandar no grupo que a ponte do Rio Capibaribe caiu agora com a chuva e a barragem de Tapacurá estourou!!'
  },
  {
    id: 'demo-video-antigo',
    label: '🟡 Mídia Antiga: Enchente de 2022',
    text: 'Olha o vídeo da água cobrindo os carros inteiros no Jardim Monte Verde e na Agamenon agora (vídeo circulando desde maio de 2022 com data cortada).'
  },
  {
    id: 'demo-confirmado',
    label: '🟢 Real: Alagamento na Imbiribeira',
    text: 'Atenção pessoal, a Av. Mascarenhas de Moraes na Imbiribeira está com ponto de alagamento agora por causa da chuva de 42mm.'
  }
];
