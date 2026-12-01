export const HACKATHON_STAGES = [
  {
    id: 'etapa-1',
    number: 1,
    name: 'Etapa 1 · Prévia',
    subtitle: 'Prevenir e Cuidar (Antes da Chuva)',
    accent: '#0f766e',
    badge: '🟢 2 apps ativos',
    description:
      'Monitoramento preventivo de canais, mangues e barreiras, além de economia circular para evitar o entupimento da drenagem antes do período chuvoso.',
    apps: [
      {
        id: 'manguevivo',
        code: '1.1',
        name: 'MangueVivo · Sentinela dos Canais',
        tagline: 'Visão Computacional + Zeladoria Cidadã na RMR',
        status: 'ativo',
        port: 3015,
        folder: 'manguevivo',
        previewUrl: '/assets/previews/manguevivo.jpg',
        emoji: '🦀',
        aiFeature: 'Classifica risco em fotos de canais, barreiras e mangues + gera ofício EMLURB/Defesa Civil + guia em áudio.',
        problem:
          'Alagamentos e deslizamentos na RMR são agravados pelo entupimento de canais com lixo/entulho, degradação dos manguezais e falta de manutenção preventiva em barreiras.',
        demoSummary:
          'Tirar foto (ou usar Demo Palco) de canal obstruído/barreira → IA classifica risco em segundos, plota no mapa do Recife e gera ofício técnico.'
      },
      {
        id: 'ecotroca',
        code: '1.2',
        name: 'EcoTroca nos Canais',
        tagline: 'Economia Circular + Contagem de Recicláveis por IA',
        status: 'ativo',
        port: 3016,
        folder: 'ecotroca',
        previewUrl: '/assets/previews/ecotroca.jpg',
        emoji: '♻️',
        aiFeature: 'Conta garrafas PET, latinhas e papelão na foto, calcula litros de vazão salvos no canal e aciona colaboradores locais.',
        problem:
          'Toneladas de garrafas PET e plásticos descartados nas pontas de rua vão parar nos 99 canais do Recife, bloqueando o escoamento na primeira chuva forte.',
        demoSummary:
          'Fotografar recicláveis → IA conta itens, calcula vazão livre no canal, credita EcoPontos para vouchers no bairro e dispara coleta para o painel do Colaborador.'
      }
    ]
  },
  {
    id: 'etapa-2',
    number: 2,
    name: 'Etapa 2 · Durante',
    subtitle: 'Alertar e Proteger (No Momento Crítico)',
    accent: '#ea580c',
    badge: '🟢 2 apps ativos',
    description:
      'Proteção da vida durante chuva forte e maré alta, com evacuação comunitária assistida e combate em tempo real a boatos no WhatsApp.',
    apps: [
      {
        id: 'salva-vizinho',
        code: '2.1',
        name: 'Salva-Vizinho IA',
        tagline: 'Rede de Evacuação Assistida para Idosos e PCDs (150m)',
        status: 'ativo',
        port: 3017,
        folder: 'salva-vizinho',
        previewUrl: '/assets/previews/salva-vizinho.jpg',
        emoji: '🆘',
        aiFeature: 'Orquestra evacuação em 60 segundos com checklist sonoro personalizado e pareamento de vizinhos guardiões num raio de 150m.',
        problem:
          'Durante alertas vermelhos de chuva forte, idosos acamados, cadeirantes e pessoas com mobilidade reduzida em barreiras não conseguem evacuar sozinhos a tempo.',
        demoSummary:
          '2 celulares no palco: Celular A aperta "SOS Evacuação" → Celular B (vizinho guardião) dispara alerta com distância e checklist de 60s gerado pela IA.'
      },
      {
        id: 'corta-boato',
        code: '2.2',
        name: 'Corta-Boato Climático',
        tagline: 'Verificador Instantâneo de Áudios, Fotos e Alertas',
        status: 'ativo',
        port: 3018,
        folder: 'corta-boato',
        previewUrl: '/assets/previews/corta-boato.jpg',
        emoji: '🛡️',
        aiFeature: 'Cruza mídia suspeita com dados oficiais (APAC/Defesa Civil/Maré) e devolve Card Verificado pronto para compartilhar no WhatsApp.',
        problem:
          'Em dias de temporal no Recife, grupos de WhatsApp espalham vídeos antigos e áudios falsos de enchentes, gerando pânico e travando rotas de fuga.',
        demoSummary:
          'Subir print antigo ou gravar áudio alarmista → IA carimba em segundos "🔴 BOATO / MÍDIA FORA DE CONTEXTO" com boletim real do dia.'
      }
    ]
  },
  {
    id: 'etapa-3',
    number: 3,
    name: 'Etapa 3 · Depois',
    subtitle: 'Mobilizar e Recuperar (Pós-Enchente)',
    accent: '#0284c7',
    badge: '🟢 1 app ativo',
    description:
      'Conexão direta e auditada entre famílias que perderam bens na cheia, ONGs parceiras (como o Movimento Pró-Criança) e doadores.',
    apps: [
      {
        id: 'adote-recomeco',
        code: '3.1',
        name: 'Adote um Recomeço Verificado',
        tagline: 'Doação Auditada por IA + Antifraude de Cheia Atual',
        status: 'ativo',
        port: 3019,
        folder: 'adote-recomeco',
        previewUrl: '/assets/previews/adote-recomeco.svg',
        emoji: '🤝',
        aiFeature: 'Bloqueia fotos antigas da galeria, valida GPS na mancha da cheia atual, detecta itens perdidos e fecha o ciclo com foto de entrega.',
        problem:
          'Famílias perdem colchões, roupas e móveis nas cheias enquanto doadores e ONGs sofrem com desencontro logístico e golpes usando fotos recicladas.',
        demoSummary:
          'Testar bloqueio de foto antiga → fazer captura ao vivo no palco aprovada com Selo IA → ONG/Doador atende o pedido e confirma entrega.'
      }
    ]
  }
];
