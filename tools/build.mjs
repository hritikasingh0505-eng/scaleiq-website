#!/usr/bin/env node
// ScaleIQ production build: check → copy src/ to dist/ → add content hashes to CSS/JS links
// (so browsers always fetch the latest version after a deploy) → write build info.
// No bundler is needed: the site is plain HTML, CSS and JavaScript. No dependencies.
import { rmSync, cpSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src'), DIST = join(ROOT, 'dist');

execSync(`node ${JSON.stringify(join(ROOT, 'tools/check.mjs'))}`, { stdio: 'inherit' });

rmSync(DIST, { recursive: true, force: true });
cpSync(SRC, DIST, { recursive: true });

const indexPath = join(DIST, 'index.html');
let html = readFileSync(indexPath, 'utf8'), n = 0;
html = html.replace(/((?:src|href)=")((?:styles|scripts)\/[^"?]+\.(?:css|js))"/g, (all, attr, path) => {
  const file = join(DIST, path); if (!existsSync(file)) return all;
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 10); n++;
  return `${attr}${path}?v=${hash}"`;
});
writeFileSync(indexPath, html);

let commit = process.env.VERCEL_GIT_COMMIT_SHA || '';
if (!commit) { try { commit = execSync('git rev-parse --short HEAD', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { commit = 'local'; } }
writeFileSync(join(DIST, 'build-info.json'), JSON.stringify({ builtAt: new Date().toISOString(), commit: commit.slice(0, 12), env: process.env.VERCEL_ENV || 'local' }, null, 2) + '\n');

execSync(`node ${JSON.stringify(join(ROOT, 'tools/check.mjs'))} --dist`, { stdio: 'inherit' });
console.log(`✓ Built dist/ (${n} stylesheets and scripts fingerprinted). Preview it with: npm run preview`);
