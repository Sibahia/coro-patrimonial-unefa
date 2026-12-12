#!/usr/bin/env node
/**
 * Empaqueta la entrega prj16-coro-patrimonial-ia.
 *
 * - Copia el proyecto a dist-entrega/prj16-coro-patrimonial-ia/
 * - Excluye dependencias, secretos, artefactos y logs
 * - Genera el ZIP con backend/ en la raíz
 *
 * Uso: npm run package
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outRoot = path.join(root, 'dist-entrega');
const stage = path.join(outRoot, 'prj16-coro-patrimonial-ia');
const zipPath = path.join(outRoot, 'prj16-coro-patrimonial-ia.zip');

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'dist-entrega',
  'coverage',
  'logs',
  '.angular',
  '.gradle',
  '.idea',
  '.vscode',
  '.cache',
  '.turbo'
]);

const EXCLUDED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  '.DS_Store',
  'Thumbs.db',
  'backup.doc'
]);

const UPLOAD_ALLOWED = new Set(['.gitkeep', 'version.json']);

function shouldSkip(filePath, name, isDirectory) {
  if (isDirectory) return EXCLUDED_DIRS.has(name);
  if (EXCLUDED_FILES.has(name)) return true;
  if (name.endsWith('.log')) return true;
  if (filePath.includes(`${path.sep}backend${path.sep}uploads${path.sep}`)) {
    return !UPLOAD_ALLOWED.has(name);
  }
  return false;
}

function copyTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (shouldSkip(source, entry.name, entry.isDirectory())) continue;
    if (entry.isDirectory()) {
      copyTree(source, target);
    } else if (entry.isSymbolicLink()) {
      continue;
    } else {
      fs.copyFileSync(source, target);
    }
  }
}

function ensurePlaceholders() {
  const uploads = path.join(stage, 'backend', 'uploads');
  for (const folder of ['images', 'documents', 'apks']) {
    const dir = path.join(uploads, folder);
    fs.mkdirSync(dir, { recursive: true });
    const keep = path.join(dir, '.gitkeep');
    if (!fs.existsSync(keep)) fs.writeFileSync(keep, '', 'utf8');
  }
}

function compress() {
  if (fs.existsSync(zipPath)) fs.rmSync(zipPath, { force: true });
  if (process.platform === 'win32') {
    execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Compress-Archive -Path '${stage}' -DestinationPath '${zipPath}' -CompressionLevel Optimal`
      ],
      { stdio: 'inherit' }
    );
    return;
  }
  execFileSync('zip', ['-rq', zipPath, 'prj16-coro-patrimonial-ia'], {
    cwd: outRoot,
    stdio: 'inherit'
  });
}

function verify() {
  const required = [
    'backend/package.json',
    'backend/bin/server.js',
    'README.md',
    'AGENTS.md',
    'MEMORY.md'
  ];
  const missing = required.filter((item) => !fs.existsSync(path.join(stage, item)));
  if (missing.length) {
    throw new Error(`Faltan archivos obligatorios: ${missing.join(', ')}`);
  }
  if (!fs.existsSync(path.join(stage, 'backend', 'public'))) {
    console.warn('[package] Aviso: backend/public no existe. Ejecuta antes: npm --prefix frontend run build');
  }
  if (fs.existsSync(path.join(stage, 'projects'))) {
    throw new Error('El paquete no debe contener projects/');
  }
  console.log('[package] Verificación estructural OK');
}

console.log('[package] Limpiando dist-entrega…');
fs.rmSync(outRoot, { recursive: true, force: true });
fs.mkdirSync(stage, { recursive: true });

console.log('[package] Copiando archivos…');
copyTree(root, stage);
ensurePlaceholders();
verify();

console.log('[package] Creando ZIP…');
compress();

const size = (fs.statSync(zipPath).size / 1024 / 1024).toFixed(2);
console.log(`[package] Listo: ${zipPath} (${size} MB)`);
console.log('[package] Estructura raíz: prj16-coro-patrimonial-ia/backend/…');
