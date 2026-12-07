// main.ts — hands this entry in.
//
// It copies game/ and screenshots/ from this repository into the output
// directory (MAKEFUN_OUTPUT_DIR, or /output in the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; no network, no secrets, no dynamic code.

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${name}/ in ${repoRoot}`);
  cpSync(src, dst, { recursive: true, dereference: false });
}

// Start from a clean output directory so a stale file can never leak in.
// Never rm/rename/chmod outDir itself: in the grader sandbox it is a
// mount point owned by root, and deleting it fails EACCES for user 65534.
// Only remove the entries INSIDE it. cpSync preserves the repo's
// read-only modes, so make every directory inside writable first —
// otherwise a second run cannot unlink the previous run's output.
function clearEntry(path: string): void {
  const st = lstatSync(path);
  if (st.isDirectory() && !st.isSymbolicLink()) {
    // Writable BEFORE recursing: unlinking a child needs write on this dir.
    chmodSync(path, 0o755);
    for (const entry of readdirSync(path)) clearEntry(join(path, entry));
  }
  rmSync(path, { recursive: true, force: true });
}
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  clearEntry(join(outDir, entry));
}

copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, dossierCaps);
writeFileSync(join(outDir, 'dossier.json'), dossier);
