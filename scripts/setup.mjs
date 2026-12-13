import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

const PROJECTS = [
  'hub',
  'manguevivo',
  'ecotroca',
  'salva-vizinho',
  'corta-boato',
  'adote-recomeco'
];

const shouldStart = process.argv.includes('--start');
const envOnly = process.argv.includes('--env-only');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function readRootGeminiKey() {
  if (process.env.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY.trim();
  }

  const rootEnvPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(rootEnvPath)) return '';

  const content = fs.readFileSync(rootEnvPath, 'utf8');
  const match = content.match(/^GEMINI_API_KEY=(.*)$/m);
  return match ? match[1].trim() : '';
}

function ensureEnvFile(folder, projectDir, rootGeminiKey) {
  const envExample = path.join(projectDir, '.env.example');
  const envFile = path.join(projectDir, '.env');

  if (!fs.existsSync(envExample)) {
    return;
  }

  if (fs.existsSync(envFile)) {
    console.log(`ℹ️  ${folder}/.env já existe (mantido sem alterações).`);
    return;
  }

  let content = fs.readFileSync(envExample, 'utf8');
  if (rootGeminiKey) {
    content = content.replace(/^GEMINI_API_KEY=.*$/m, `GEMINI_API_KEY=${rootGeminiKey}`);
  }

  fs.writeFileSync(envFile, content, 'utf8');
  console.log(`📝 Criado ${folder}/.env a partir de .env.example`);
}

function runCommand(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log('📡 Antena na Lama — Setup do ambiente\n');

const rootGeminiKey = readRootGeminiKey();

for (const folder of PROJECTS) {
  const projectDir = path.join(ROOT_DIR, folder);
  if (!fs.existsSync(path.join(projectDir, 'package.json'))) {
    console.warn(`⚠️  Ignorando ${folder} (package.json não encontrado).`);
    continue;
  }

  ensureEnvFile(folder, projectDir, rootGeminiKey);

  if (!envOnly) {
    console.log(`📦 Instalando dependências em ${folder}/...`);
    runCommand(npmCmd, ['install'], projectDir);
  }
}

console.log(
  envOnly
    ? '\n✅ Arquivos .env verificados/criados!'
    : '\n✅ Arquivos .env e dependências configurados com sucesso!'
);

if (shouldStart && !envOnly) {
  console.log('\n🚀 Iniciando Hub Central e soluções ativas...\n');
  runCommand(npmCmd, ['start'], path.join(ROOT_DIR, 'hub'));
} else if (!envOnly) {
  console.log('👉 Para rodar tudo localmente, execute: npm start');
}
