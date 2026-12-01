# ♻️ EcoTroca nos Canais (MVP)

**Hackathon APONTI Academy: Devs Criam com IA (REC'n'Play 2026)**  
**Desafio:** *Antena na Lama* · **Etapa:** Prévia (*Prevenir e Cuidar*)

PWA Mobile-First de **Economia Circular + Visão Computacional** para evitar que garrafas PET, latinhas, plásticos e papelão entupam os **99 canais do Recife** e os manguezais da RMR.

---

## 🚀 Como Rodar Localmente

```bash
cd ecotroca
npm install
cp .env.example .env   # Opcional: preencha GEMINI_API_KEY
npm start
```

Acesse: `http://localhost:3016`

### Rodar os Testes Automatizados Locais
```bash
npm test
```

---

## 🎬 Fluxo de Demonstração ao Vivo no Palco
1. **Celular A (Morador):** Abra `http://localhost:3016`, toque em **🎬 Demo Palco** (ou aponte a câmera para garrafas PET/latinhas reais) e clique em **🤖 Contar Recicláveis & Calcular Vazão**.
2. A IA exibe a contagem, o **Impacto Hidráulico Evitado** (litros de vazão preservados no canal do bairro) e credita os **EcoPontos** na hora.
3. **Celular B (Colaborador / Cooperativa):** Na aba **🛵 Colaborador**, clique em **🔄 Atualizar** e aceite a coleta ao vivo!
4. **Carteira & Trocas:** Na aba **🎟️ Trocas**, resgate um benefício local (Feira Livre, Padaria ou Oficina Pró-Criança) e gere o **Voucher `ECO-...`**.

---

## 🛡️ Relatório de Auditoria de IA (Badge *IA com Propósito*)
1. **Saída Estruturada:** `gemini-2.5-flash` retorna apenas contagem estruturada em JSON (`pet`, `aluminio`, `plastico_rigido`, `papelao`).
2. **Cálculo Determinístico de Impacto:** peso (kg), litros de vazão preservados e EcoPontos são calculados por fórmula auditável em `src/services/recyclablesAiService.js` (evitando alucinação matemática da LLM).
3. **Fallback Seguro:** em caso de ausência de chave, timeout (12s) ou JSON malformado, o sistema usa fallback determinístico sem erro 500.
