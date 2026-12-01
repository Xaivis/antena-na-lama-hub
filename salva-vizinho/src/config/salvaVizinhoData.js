export const RISK_AREAS = [
  {
    name: 'Ibura (UR-2 / Barreira)',
    shelter: 'Escola Municipal Prof. Paulo Freire (UR-2)',
    distanceMeters: 80,
    lat: -8.1172,
    lng: -34.9412
  },
  {
    name: 'Casa Amarela / Alto José do Pinho',
    shelter: 'Quadra da Escola Municipal Alto José do Pinho',
    distanceMeters: 95,
    lat: -8.0258,
    lng: -34.9182
  },
  {
    name: 'Coque / Joana Bezerra',
    shelter: 'Sede Movimento Pró-Criança (Unidade Coelhos/Coque)',
    distanceMeters: 110,
    lat: -8.0695,
    lng: -34.8965
  },
  {
    name: 'Canal do Arruda',
    shelter: 'Igreja Batista e Centro Comunitário do Arruda',
    distanceMeters: 75,
    lat: -8.0268,
    lng: -34.8925
  },
  {
    name: 'Jardim São Paulo / Tejipió',
    shelter: 'Escola Municipal Jardim São Paulo',
    distanceMeters: 120,
    lat: -8.0858,
    lng: -34.9389
  },
  {
    name: 'Dois Unidos / Passarinho',
    shelter: 'Associação de Moradores de Dois Unidos',
    distanceMeters: 90,
    lat: -8.0041,
    lng: -34.9102
  }
];

export const VULNERABILITY_PROFILES = {
  idoso_acamado: {
    id: 'idoso_acamado',
    label: 'Idoso acamado / mobilidade reduzida',
    emoji: '👵',
    guardiansNeeded: 2,
    defaultChecklist: [
      'Pegue imediatamente a sacola de remédios de uso contínuo e receita.',
      'Desligue o disjuntor geral da casa e feche o registro do botijão de gás.',
      'Separe documento com foto, cartão do SUS e um agasalho/manta seca.',
      'Aguarde na porta de saída mais alta enquanto os 2 vizinhos guardiões chegam em ~2 minutos.'
    ]
  },
  cadeirante: {
    id: 'cadeirante',
    label: 'Pessoa cadeirante / PCD',
    emoji: '♿',
    guardiansNeeded: 2,
    defaultChecklist: [
      'Desligue o disjuntor de energia para evitar choques se a água subir.',
      'Proteja documentos, celular e medicamentos em sacola plástica fechada.',
      'Mantenha a cadeira travada em local seco próximo à entrada principal.',
      'Os guardiões acionados farão a transposição pela rota sem escadarias até o abrigo acessível.'
    ]
  },
  gestante: {
    id: 'gestante',
    label: 'Gestante / Recém-nascido',
    emoji: '🤰',
    guardiansNeeded: 1,
    defaultChecklist: [
      'Pegue o cartão da gestante, documentos pessoais e bolsa do bebê.',
      'Desligue a chave geral de energia e feche o registro do gás.',
      'Calce sapato fechado antiderrapante — não caminhe descalça na enxurrada.',
      'Siga acompanhada pelo vizinho guardião pela rua principal até o ponto de apoio.'
    ]
  },
  familia_criancas: {
    id: 'familia_criancas',
    label: 'Família com crianças pequenas',
    emoji: '👧',
    guardiansNeeded: 1,
    defaultChecklist: [
      'Mantenha todas as crianças juntas e de mãos dadas perto da saída.',
      'Desligue o disjuntor geral, feche o gás e leve água potável + documentos.',
      'Nunca atravesse correntezas ou bocas de lobo abertas.',
      'Acompanhe o guardião da rua até o abrigo escolar sinalizado.'
    ]
  }
};
