# Ideias de Soluções — Hackathon APONTI Academy: Devs Criam com IA (REC'n'Play 2026)

**Referência:** Edital de Chamada Pública nº 01/2026 (`01_Edital_de_Chamada_Publica (2).docx.pdf`)  
**Desafio Único:** *Antena na Lama* — Soluções com IA para ajudar a população da Região Metropolitana do Recife (RMR) a se preparar, se proteger e/ou se recuperar de eventos climáticos extremos e cuidar dos rios, mangues e encostas.  
**Data do Evento:** 12 e 13 de novembro de 2026 (Code Freeze às 16h do Dia 2)

---

## 1. Etapa Prévia — Caminho: *Prevenir e Cuidar*
> **Foco:** Monitoramento preventivo de encostas, canais, rios e manguezais, educação ambiental comunitária e mitigação de riscos antes da chuva cair.

### ⭐ Ideia 1.1 (Favorita): MangueVivo / Sentinela dos Canais (Visão Computacional + Zeladoria Cidadã)
* **O Problema na RMR:** O alagamento no Recife não depende só da chuva; depende do assoreamento de canais, descarte irregular de lixo/entulho que trava a drenagem e degradação das áreas de mangue.
* **A Solução (App Web/PWA Mobile):** O morador tira uma foto pelo celular de um ponto crítico no seu bairro (lixo acumulado em canal, barreira com plástico rasgado, rachadura em muro de arrimo ou desmatamento no mangue) e envia com geolocalização de 1 clique.
* **Como a IA entra:**
  * **IA Multimodal (Visão + Texto):** Analisa a foto automaticamente para classificar o **tipo de risco** (obstrução de drenagem, risco de deslizamento em encosta, agressão ao mangue), estima a **gravidade (Baixa, Média, Crítica)** e gera automaticamente dois textos: um **chamado técnico formal** para órgãos públicos (EMLURB/Defesa Civil) e um **guia de ação preventiva segura** para a comunidade.
* **Papel do(a) Validador(a) (Movimento Pró-Criança):** Validar se a linguagem das categorias faz sentido para jovens e moradores de periferia (ex.: usar termos locais como *"barreira"*, *"lona"*, *"canal entupido"*) e testar o fluxo de foto no celular.
* **Diferencial no Pitch:** Mostrar ao vivo no palco: tirar foto de uma imagem de canal obstruído ou encosta e a IA classificar e plotar no mapa da RMR em segundos.

---

### Ideia 1.2 (Nova): EcoTroca nos Canais (Visão Computacional + Economia Circular para Evitar Entupimento de Drenagem)
* **O Problema na RMR:** Toneladas de garrafas PET, plásticos e descartáveis vão parar diariamente nos 99 canais do Recife e nos manguezais do Capibaribe/Beberibe/Tejipió, bloqueando o escoamento da água na primeira chuva forte.
* **A Solução (PWA Mobile):** Um app que transforma a limpeza preventiva do bairro em benefício direto. Antes que o resíduo vá para o canal ou ponta de rua, o morador ou jovem separa o material reciclável e tira uma única foto pelo celular.
* **Como a IA entra:**
  * **Visão Computacional de Contagem e Volume:** A IA identifica automaticamente na foto os tipos de materiais (PET, alumínio, plástico rígido, papelão), estima o peso/volume e calcula o **"Impacto Hidráulico Evitado"** (ex.: *"Essas 40 garrafas evitam o entupimento de 1 boca de lobo da sua rua"*).
  * **Roteirização Inteligente de Coleta:** Agrupa os pontos do bairro em tempo real para acionar catadores autônomos e cooperativas locais, gerando créditos/pontos trocáveis em feiras livres, padarias ou eventos culturais da comunidade.
* **Papel do(a) Validador(a):** Definir quais recompensas ou gamificações engajam de verdade a juventude do bairro e validar a simplicidade do envio da foto.
* **Diferencial no Pitch:** Apontar a câmera do celular para sacolas com garrafas plásticas no palco e mostrar a IA calculando na hora o volume, o impacto no canal e gerando o chamado para o catador mais próximo.

---

### Ideia 1.3 (Nova): Termômetro do Mangue & Microbacias (IA Espacial + Missões Jovens de Resiliência)
* **O Problema na RMR:** Os jovens e moradores muitas vezes não percebem como a destruição de uma borda de mangue ou a impermeabilização/entupimento de bueiros numa rua específica condena todo o quarteirão a alagar.
* **A Solução (PWA Gamificado de Ciência Cidadã):** Um mapa interativo dividido por microbacias do Recife onde jovens cumprem "Missões de Diagnóstico" na sua rua (fotografar bueiros/grelhas entupidas, áreas sem permeabilidade, margens de rio assoreadas ou pontos de plantio de mangue).
* **Como a IA entra:**
  * **Cálculo do Índice de Resiliência da Quadra:** A IA analisa as fotos das grelhas/bueiros e margens de rio, cruza com a cota de altitude da rua e calcula a **Nota de Proteção Natural da Rua (0 a 10)**, sugerindo micro-intervenções práticas (ex.: desobstrução prioritária de 3 bueiros específicos antes do inverno, criação de jardim de chuva escolar ou mutirão de replantio de mangue).
* **Papel do(a) Validador(a):** Co-criar a dinâmica das missões para que funcione como uma gincana real entre turmas/comunidades do Movimento Pró-Criança.

---

## 2. Etapa Durante — Caminho: *Alertar e Proteger*
> **Foco:** Proteção da vida no momento crítico do evento extremo, com ferramentas visuais, rápidas e acionáveis durante a chuva e a maré alta.

### ⭐ Ideia 2.1 (Favorita): Abrigo Perto / Rota Segura IA (Geolocalização de Emergência para Abrigos, Escolas e Pontos de Apoio)
* **O Problema na RMR:** No momento em que ocorre um incidente (alagamento subindo rápido, transbordamento de canal ou risco de deslizamento de barreira), o morador precisa sair rápido, mas não sabe **para onde ir**: qual escola, igreja, centro comunitário ou abrigo municipal mais próximo está **realmente aberto, com vagas disponíveis e com caminho seguro** (sem precisar atravessar uma rua já alagada ou área de encosta interditada).
* **A Solução (App Web/PWA Mobile com Geolocalização Instantânea):** Ao abrir o app no celular e tocar em **"Preciso de um Ponto Seguro Agora"**, o sistema captura a geolocalização (GPS) do usuário e exibe imediatamente os **pontos de acolhimento mais próximos** (abrigos oficiais da Defesa Civil, escolas, igrejas parceiras e sedes comunitárias como o Movimento Pró-Criança), indicando exatamente para qual ir e o trajeto seguro a pé ou de veículo.
* **Como a IA entra:**
  * **Motor de Decisão e Triagem de Destino (Não apenas distância em linha reta):** O ponto mais próximo no mapa pode estar inacessível por causa de um canal transbordando ou já estar lotado. A IA cruza em segundos: **1) Geolocalização do morador**, **2) Cota do terreno e ruas reportadas com alagamento/interdição**, **3) Capacidade atual de cada ponto de apoio** e **4) Necessidade da família** (ex.: se tem idoso/cadeirante, bebê ou animal de estimação, direciona para um ponto com acessibilidade e estrutura adequada).
  * **Copiloto de Deslocamento por Voz e Referências Locais:** Gera instruções curtas por áudio e tela de alto contraste (ideal para quem está caminhando na chuva ou com pouca bateria), usando referências reais da comunidade (*"Siga 350m pela via principal em direção à Escola Municipal X; evite a travessa do canal"*), além de gerar um link automático de **"Estou seguro indo para o Ponto de Apoio X"** para enviar à família no WhatsApp.
* **Papel do(a) Validador(a) (Movimento Pró-Criança):** Mapear os pontos de apoio reais que a comunidade reconhece e confia (quadras de escolas, igrejas, associações e unidades do Pró-Criança) e validar se o fluxo leva no máximo 2 toques na tela do celular.
* **Diferencial no Pitch:** Demonstrar ao vivo no celular: simular um incidente, ativar a geolocalização com 1 toque e mostrar a IA recomendando instantaneamente a escola/ponto de apoio mais próximo e seguro, desviando de um ponto de alagamento no mapa.

---

### Ideia 2.2 (Nova): Salva-Vizinho IA (Rede de Evacuação Assistida para Idosos, PCDs e Crianças em Áreas de Risco)
* **O Problema na RMR:** Quando a chuva aperta de madrugada e o risco de deslizamento ou inundação sobe, o maior drama nas barreiras e áreas ribeirinhas é retirar a tempo **pessoas com mobilidade reduzida** (idosos acamados, cadeirantes, gestantes, crianças pequenas).
* **A Solução (PWA de Resposta Comunitária):** Um sistema de "Pareamento Solidário de Emergência" por microárea (raio de 150 metros). Moradores vulneráveis ficam vinculados a vizinhos voluntários ("Guardiões da Rua") e ao ponto de abrigo seguro mais próximo.
* **Como a IA entra:**
  * **Orquestrador de Evacuação em 60 Segundos:** Quando o alerta climático atinge a área (cruzando volume de chuva na hora + maré alta), a IA dispara um protocolo personalizado: gera um checklist sonoro/visual de emergência para a família (pegar remédio específico, desligar disjuntor, fechar gás) e aciona os vizinhos guardiões disponíveis para ajudar no deslocamento físico até a escola/igreja/sede comunitária aberta.
* **Papel do(a) Validador(a):** Mapear como funciona a solidariedade real entre vizinhos nas comunidades durante uma noite de chuva forte e ajustar a tela para ter apenas 1 botão gigante de *"Preciso de Ajuda para Sair"*.

---

### Ideia 2.3 (Nova): Corta-Boato Climático (Verificador Instantâneo de Áudios, Fotos e Alertas de Chuva)
* **O Problema na RMR:** Em todo temporal no Recife, grupos de WhatsApp da família e do bairro ficam caóticos com vídeos antigos (de enchentes de 2022), áudios falsos de rompimento de barragens ou pontes interditadas, gerando pânico, correria desnecessária e travamento das vias.
* **A Solução (PWA + Bot Verificador Rápido):** Uma central onde o cidadão cola um texto, envia um áudio encaminhado ou sobe um print/foto de suposto alagamento para checagem imediata.
* **Como a IA entra:**
  * **Agente de Checagem Multimodal em Tempo Real:** A IA analisa a imagem/áudio e cruza instantaneamente com os dados oficiais do dia (APAC, Defesa Civil do Recife, CTTU, Tábua de Maré atual) e com os relatos geolocalizados dos últimos 30 minutos.
  * **Gerador de Card "Fato vs. Boato":** Responde em 5 segundos com um selo visual (*🟢 Confirmado Agora*, *🟡 Vídeo Antigo fora de contexto* ou *🔴 Boato Falso*) e gera um resumo curto pronto para o morador compartilhar de volta no WhatsApp da comunidade, acalmando os moradores e informando a orientação correta.
* **Papel do(a) Validador(a):** Trazer exemplos reais de boatos que circulam nos grupos de WhatsApp dos bairros em dias de chuva para treinar os prompts da IA.

---

## 3. Etapa Depois — Caminho: *Mobilizar e Recuperar*
> **Foco:** Conexão direta entre famílias que perderam bens na enchente e órgãos públicos, ONGs e instituições doadoras (colchões, roupas, alimentos, móveis), com **comprovação antifraude por IA e geolocalização** de que a perda ocorreu naquela cheia específica (bloqueando fotos/vídeos antigos).

### ⭐ Ideia 3.1 (Favorita): Elo Solidário / Match Verificado IA (Conexão Direta de Bens Perdidos com ONGs e Órgãos + Comprovação Antifraude de Cheia Atual)
* **O Problema na RMR:** Após uma grande cheia no Recife, famílias perdem colchões, roupas, calçados e eletrodomésticos, enquanto ONGs (como o Movimento Pró-Criança), igrejas e órgãos públicos recebem doações mas sofrem com dois problemas graves: **1) Desencontro logístico** (não saber exatamente quem precisa do quê em cada rua) e **2) Tentativas de fraude** (pessoas mal-intencionadas usando fotos antigas de enchentes passadas ou baixadas da internet para pedir doações, tirando de quem realmente perdeu tudo naquele dia).
* **A Solução (App Web/PWA Mobile com Câmera Autenticada):** Uma plataforma que conecta diretamente o morador que teve perdas na cheia às instituições, ONGs e órgãos que possuem vestimentas, colchões, cestas básicas e móveis disponíveis mais próximos da sua geolocalização, exigindo uma **Comprovação Instantânea de Perda Real** no momento do pedido.
* **Como a IA e o Sistema garantem que a prova é real e daquela cheia (Antifraude):**
  1. **Bloqueio de Galeria + Captura Ao Vivo com GPS e Timestamp:** O app não permite subir fotos ou vídeos salvos no celular ou recebidos no WhatsApp. O usuário precisa tirar a foto na hora pela câmera integrada do app, que grava a **geolocalização exata (GPS)** e o **horário oficial do servidor**.
  2. **Cruzamento Geoespacial com a Mancha da Cheia do Dia:** A IA verifica automaticamente se a coordenada GPS de onde a foto foi tirada está dentro de uma rua/bacia que **realmente registrou alagamento nas últimas 48h** (dados da APAC/Defesa Civil e relatos da região).
  3. **Visão Computacional de Inventário de Perdas + Desafio Visual ("Prova de Vida da Cheia"):** Ao fotografar o ambiente atingido (mostrando a marca de água/lama e os itens danificados), o app pede um pequeno código/gesto do dia na captura, e a **IA de Visão Computacional** identifica automaticamente os itens perdidos na cena (*ex.: 1 colchão molhado, roupas, guarda-roupa danificado*), além de checar por *hash visual* se aquela imagem já não foi usada em outro cadastro ou retirada da internet.
  4. **Match Automático com ONGs e Órgãos Próximos:** Uma vez validado com o **Selo de Perda Comprovada**, a IA cruza a lista de itens perdidos com o estoque das ONGs, igrejas e órgãos de assistência social mais próximos do morador, reservando o colchão/kit de vestimenta e informando onde e quando retirar (ou agendando a entrega).
* **Papel do(a) Validador(a) (Movimento Pró-Criança):** Validar o fluxo para que a comprovação antifraude seja rigorosa contra golpes, mas simples e respeitosa para o morador que acabou de passar por uma enchente, além de representar a ponta da instituição que recebe os pedidos validados.
* **Diferencial no Pitch:** Demonstrar ao vivo no palco os 2 cenários: tentar usar uma foto antiga da internet (o sistema bloqueia/rejeita na hora!) e, em seguida, fazer uma captura ao vivo pelo celular onde a IA valida a localização/data, identifica o item perdido na imagem e já conecta com o estoque de colchões/roupas da ONG mais próxima!

---

### Ideia 3.2 (Nova — Mesma Linha): Vistoria Expressa IA (Validação Antifraude de Moradia Atingida para Liberação Rápida de Auxílios, Cestas e Kits em Órgãos e ONGs)
* **O Problema na RMR:** Para liberar colchões, kits dormitório, cestas básicas, materiais de reconstrução (telhas, lonas) ou auxílios emergenciais, órgãos públicos (Defesa Civil / Assistência Social) e grandes ONGs precisam comprovar que a residência foi atingida naquela chuva. Como a vistoria presencial demora dias ou semanas, quem perdeu tudo fica esperando no chão molhado, enquanto cadastros puramente autodeclaratórios sofrem com fraudes.
* **A Solução (PWA de Auto-Vistoria Guiada e Auditada por IA):** O morador realiza pelo celular uma **"Vistoria Guiada de 60 Segundos"** (sem poder usar arquivos antigos da galeria) para comprovar o impacto na sua casa e liberar imediatamente um **Voucher/QR Code Verificado** para retirar seus itens no ponto de distribuição mais próximo.
* **Como a IA entra (Comprovação e Conexão):**
  * **Protocolo de 3 Capturas Ao Vivo Encadeadas:** O app guia o morador a capturar na hora: **1) Fachada/rua** com geolocalização ativa dentro da área afetada do dia; **2) Marca de cheia / danos internos** (móveis, colchões, eletrodomésticos molhados); **3) Documento ou rosto do responsável**.
  * **IA Auditora de Consistência e Temporalidade:** A IA analisa se a iluminação, o ambiente contínuo e os metadados de rede/GPS confirmam uma captura ao vivo legítima naquela enchente (barrando fotos de telas de computador, fotos impressas ou imagens antigas), classifica o **Grau de Perda da Família** e já emite o **QR Code Antifraude** vinculado ao estoque da ONG ou CRAS/Prefeitura mais perto da casa do morador.
* **Papel do(a) Validador(a):** Testar o guia por voz da auto-vistoria para que qualquer morador consiga fazer os 3 cliques sem dificuldade técnica.

---

### Ideia 3.3 (Nova — Mesma Linha): Adote um Recomeço Verificado (Ponte Auditada por IA entre Famílias Afetadas, ONGs Locais e Doadores de Móveis/Roupas)
* **O Problema na RMR:** Após temporais no Recife, milhares de pessoas e empresas querem doar colchões seminovos/novos, roupas, fogões, geladeiras e enxovais infantis, mas têm medo de cair em golpes de falsos pedidos nas redes sociais (que usam vídeos e fotos de enchentes de outros anos ou estados). Por outro lado, as ONGs sérias ficam sobrecarregadas tentando checar pedido por pedido.
* **A Solução (Rede de Doação Ponto a Ponto com Tripla Validação):** Uma plataforma onde cada pedido de ajuda de uma família passa por um **Filtro de Autenticidade por IA** antes de ficar visível para as ONGs, órgãos e doadores da cidade.
* **Como a IA entra (Comprovação e Conexão):**
  * **Detector de Fraude e Fotos Recicladas:** Obriga captura em tempo real no local do alagamento atual (com trava de GPS na mancha de inundação do dia) e usa Visão Computacional para confirmar a presença física do dano e verificar que a mídia é inédita (não existe na web nem em registros de chuvas passadas).
  * **Match Geolocalizado de Logística Curta:** Conecta a família validada à **ONG/Instituição parceira mais próxima** (como o Movimento Pró-Criança, escolas ou igrejas do bairro) e aos doadores daquela mesma zona da cidade que cadastraram roupas, colchões ou móveis disponíveis.
  * **Comprovação de Entrega (Fechamento do Ciclo):** Quando o item chega à família pela ONG, uma foto final no app encerra o chamado e atualiza o painel de transparência pública.
* **Papel do(a) Validador(a):** Atuar como o "Embaixador Comunitário" na plataforma, validando como a instituição parceira recebe o alerta da IA e organiza a entrega digna para as famílias do bairro.

---

## 4. Resumo Comparativo para Levar para a Equipe

| Etapa | Ideia | Recurso Principal de IA | Facilidade de Demo ao Vivo no Palco |
| :--- | :--- | :--- | :---: |
| **1. Prévia** *(Prevenir)* | **1.1 MangueVivo / Sentinela dos Canais** ⭐ | Visão Computacional (classifica lixo/risco em canais, mangues e barreiras + gera chamado) | ⭐⭐⭐⭐⭐ |
| **1. Prévia** *(Prevenir)* | **1.2 EcoTroca nos Canais** | Visão Computacional (conta recicláveis na foto + calcula volume salvo do canal) | ⭐⭐⭐⭐⭐ |
| **1. Prévia** *(Prevenir)* | **1.3 Termômetro do Mangue & Microbacias** | IA Multimodal (avalia fotos de bueiros/mangue + calcula Score de Resiliência da Rua) | ⭐⭐⭐⭐ |
| **2. Durante** *(Alertar)* | **2.1 Abrigo Perto / Rota Segura IA** ⭐ | IA de Decisão Geolocalizada + Voz (indica abrigos, escolas e pontos de apoio mais próximos e seguros desviando de riscos) | ⭐⭐⭐⭐⭐ |
| **2. Durante** *(Alertar)* | **2.2 Salva-Vizinho IA** | IA de Orquestração e Voz (evacuação assistida entre vizinhos para idosos/PCDs) | ⭐⭐⭐⭐ |
| **2. Durante** *(Alertar)* | **2.3 Corta-Boato Climático** | IA Verificadora Multimodal (checa áudios/fotos de alagamento contra dados oficiais) | ⭐⭐⭐⭐⭐ |
| **3. Depois** *(Recuperar)* | **3.1 Elo Solidário / Match Verificado IA** ⭐ | Visão Computacional + Antifraude de Cheia Atual (bloqueia foto antiga, valida perda no GPS do dia e conecta com estoque de colchões/roupas em ONGs) | ⭐⭐⭐⭐⭐ |
| **3. Depois** *(Recuperar)* | **3.2 Vistoria Expressa IA** | Auto-Vistoria Guiada + IA Auditora (3 capturas ao vivo na mancha da cheia para liberar QR Code de cesta/colchão/auxílio sem fila) | ⭐⭐⭐⭐⭐ |
| **3. Depois** *(Recuperar)* | **3.3 Adote um Recomeço Verificado** | Detector de Fotos Recicladas + Match Geolocalizado (ponte auditada entre família afetada, ONG âncora e doadores) | ⭐⭐⭐⭐⭐ |

---

## 5. Estratégia Campeã para o Edital (Checklist Técnico e de Avaliação)

| Critério do Edital | Peso | Como garantir a pontuação máxima na prática |
| :--- | :---: | :--- |
| **Viabilidade Técnica** *(1º critério de desempate)* | **25%** | Faça o deploy público já na **manhã do Dia 1** (Vercel, Render ou Railway). Configure o GitHub Actions com **pelo menos 3 testes automatizados** passando no CI (ex.: 1 teste da rota de healthcheck da API, 1 teste de validação do payload de relato/imagem, 1 teste do fallback do serviço de IA). |
| **Criação e Inovação** | **25%** | Não faça apenas um "chat genérico". Use a IA para **extrair inteligência de fotos, áudios e relatos reais** (transformando uma foto ou áudio do morador em JSON estruturado com nível de risco, medição, categoria e ação recomendada). |
| **Solução e Impacto** | **20%** | Use dados reais de bairros e rios do Recife no protótipo (ex.: Rio Capibaribe, Rio Tejipió, Canal do Arruda, Ibura, Torrões, Jardim São Paulo, Ilha de Deus, Coque) para mostrar aderência imediata à RMR. |
| **Pitch e Comunicação** | **20%** | Nos 3 minutos, dedique 30s ao problema real validado com o jovem do Pró-Criança, **1min30s mostrando a solução funcionando ao vivo no celular**, 30s explicando a arquitetura/IA e 30s para impacto. |
| **Debate e Colaboração** | **10%** | Documente no `README.md` e cite no Pitch **o que mudou no projeto após ouvir o(a) Validador(a)** do Movimento Pró-Criança. |
| **Badge "IA com Propósito"** *(2º critério de desempate)* | **Desempate** | Crie uma seção dedicada no `README.md` chamada **Relatório de Auditoria de IA**: liste quais prompts/modelos foram usados no código, onde a IA errou durante o desenvolvimento e como a equipe corrigiu (ex.: tratamento de alucinação, validação de schema, revisão humana). |

---

## 6. Checklist Obrigatório do Code Freeze (Dia 2 — 13/11 às 16h)
- [ ] Solução funcionando no celular com **deploy público** (link acessível pela banca).
- [ ] Repositório no GitHub com **`README.md` preenchido** (incluindo seção de uso ético e auditoria de IA).
- [ ] Pelo menos **3 testes automatizados passando no CI** (GitHub Actions verde).
- [ ] Validação do problema e do protótipo registrada com o(a) **Validador(a) do Movimento Pró-Criança**.
- [ ] **Pitch de 3 minutos** ensaiado com demonstração prática.
