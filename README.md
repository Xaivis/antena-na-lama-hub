# 📡 Antena na Lama — Hub & Soluções com IA (REC'n'Play 2026)

Monorepo completo das soluções criadas para o **Hackathon APONTI Academy: Devs Criam com IA (REC'n'Play 2026)** — Desafio *Antena na Lama* (Região Metropolitana do Recife — RMR).

## 🗺️ Soluções por Etapa

| Etapa | Solução | Porta | Pasta |
| :--- | :--- | :---: | :--- |
| **Central** | **Hub · Antena na Lama** | `3000` | `hub/` |
| **1. Prévia** *(Prevenir e Cuidar)* | **1.1 MangueVivo / Sentinela dos Canais** | `3015` | `manguevivo/` |
| **1. Prévia** *(Prevenir e Cuidar)* | **1.2 EcoTroca nos Canais** | `3016` | `ecotroca/` |
| **2. Durante** *(Alertar e Proteger)* | **2.1 Salva-Vizinho IA** | `3017` | `salva-vizinho/` |
| **2. Durante** *(Alertar e Proteger)* | **2.2 Corta-Boato Climático** | `3018` | `corta-boato/` |
| **3. Depois** *(Mobilizar e Recuperar)* | **3.1 Adote um Recomeço Verificado** | `3019` | `adote-recomeco/` |

## 🚀 Como Instalar e Rodar Tudo Localmente

Na raiz do repositório:

```bash
# 1. Instalar dependências de todas as pastas e criar arquivos .env a partir de .env.example
npm run setup

# 2. Subir o Hub Central e todas as soluções ativas
npm start
```

Ou, em um único comando (instala e já sobe tudo):

```bash
npm run setup:start
```

*(Opcional: preencha `GEMINI_API_KEY` nos arquivos `.env` gerados nas subpastas para ativar a Gemini API; sem a chave, os apps usam o fallback automático.)*

Acesse o Hub Central em **`http://localhost:3000`**.
