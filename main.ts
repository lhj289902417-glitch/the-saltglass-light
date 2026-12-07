// main.ts — hand-in program for The Saltglass Light (Node 22, standard
// library only). It copies game/ and screenshots/ from beside this file to
// /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// dossier.json with buildDossier from the vendored make.fun library.
// Output is deterministic: same repository, same bytes, files mode 0644.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   then open the printed address.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, so a local run refuses what the grader would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  cpSync(from, join(out, name), { recursive: true });
}

// Pin every output mode so two runs write identical trees: 0644 for
// files, 0755 for directories, whatever the source modes were.
function pinModes(dir: string, isOutputRoot = false): void {
  // The grader's /output is a root-owned mount point: chmod on it fails
  // with EPERM for the program's user, so only pin modes below it.
  if (!isOutputRoot) chmodSync(dir, 0o755);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) pinModes(path);
    else if (entry.isFile()) chmodSync(path, 0o644);
  }
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}

pinModes(out, true);
if (process.exitCode !== 1) {
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: game/, screenshots/ and dossier.json (${dossierBytes} bytes) written to ${out}`);
}
