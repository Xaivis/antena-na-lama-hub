# 📡 Hub Central — Antena na Lama (REC'n'Play 2026)

Portal central que reúne todos os aplicativos do Hackathon APONTI Academy: *Devs Criam com IA*, separados pelas **3 etapas do desafio**:

1. **Etapa 1 · Prévia (*Prevenir e Cuidar*):**
   * 🟢 **MangueVivo · Sentinela dos Canais** (`:3015`)
   * 🟢 **EcoTroca nos Canais** (`:3016`)
2. **Etapa 2 · Durante (*Alertar e Proteger*):**
   * 🚧 **Salva-Vizinho IA** *(Em aberto)*
   * 🚧 **Corta-Boato Climático** *(Em aberto)*
3. **Etapa 3 · Depois (*Mobilizar e Recuperar*):**
   * 🚧 **Adote um Recomeço Verificado** *(Em aberto)*

## 🚀 Como Rodar Tudo com 1 Único Comando

```bash
cd hub
npm start
```

Isso sobe automaticamente:
* **Hub Central:** `http://localhost:3000`
* **MangueVivo:** `http://localhost:3015` (carregando `manguevivo/.env`)
* **EcoTroca:** `http://localhost:3016` (carregando `ecotroca/.env`)

*(Se quiser subir apenas o Hub sem auto-iniciar os apps, rode `npm run start:hub-only`.)*

### Testes Locais
```bash
npm test
```
