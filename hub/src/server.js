import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHubApp } from './app.js';
import { HACKATHON_STAGES } from './config/catalog.js';
import { checkAppHealth } from './services/statusService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, '../..');
const PORT = Number(process.env.PORT) || 3000;
const HUB_ONLY = process.env.HUB_ONLY === '1';

const children = [];

async function ensureActiveAppsRunning() {
  if (HUB_ONLY) return;

  const activeApps = HACKATHON_STAGES.flatMap((stage) => stage.apps).filter(
    (app) => app.status === 'ativo'
  );

  for (const appInfo of activeApps) {
    const alreadyUp = await checkAppHealth(appInfo.port, { timeoutMs: 800 });
    if (alreadyUp.online) {
      console.log(`✅ ${appInfo.name} já está rodando na porta ${appInfo.port}`);
      continue;
    }

    const appDir = path.join(WORKSPACE_ROOT, appInfo.folder);
    const entryFile = path.join(appDir, 'src/server.js');
    if (!fs.existsSync(entryFile)) continue;

    const child = spawn(
      process.execPath,
      ['--env-file-if-exists=.env', 'src/server.js'],
      {
        cwd: appDir,
        stdio: 'inherit'
      }
    );
    children.push(child);
    console.log(`🚀 Iniciando ${appInfo.name} na porta ${appInfo.port}...`);
  }
}

function shutdownChildren() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdownChildren);
process.on('SIGTERM', shutdownChildren);

const app = createHubApp();
app.listen(PORT, async () => {
  console.log(`📡 Hub Central Antena na Lama rodando em http://localhost:${PORT}`);
  await ensureActiveAppsRunning();
});
