// main.ts — hands Sunnypatch Garden in to make.fun.
// Copies game/ and screenshots/ from this repository to /output (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from vendor/makefun-game.ts. Node 22, standard library only.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

/** Empty a directory's contents without deleting the directory itself:
 *  the grader mounts /output as a bind mount, so removing it fails. */
function emptyDirContents(dir) {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

// Copy game/ and screenshots/ into the output dir, then build the dossier
// from what was copied so it always describes exactly what is handed in.
emptyDirContents(OUTPUT_DIR);
for (const dir of ['game', 'screenshots']) {
  const src = join(REPO_ROOT, dir);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${dir}/ in the repository`);
  cpSync(src, join(OUTPUT_DIR, dir), { recursive: true });
}
const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
console.log(`main.ts: wrote ${OUTPUT_DIR} (dossier.json ${dossier.length} bytes)`);
