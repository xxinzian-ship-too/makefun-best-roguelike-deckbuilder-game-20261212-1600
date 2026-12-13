// Ember Sigil hand-in program (Node 22, standard library only).
//
// The game lives in game/ beside this file: static HTML/CSS/JS that desktop
// Chrome plays offline with no network requests. This program copies game/
// and screenshots/ into the output directory and writes dossier.json there
// with the vendored make.fun library, exactly as the competition asks.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from this competition's rules: 160 KiB of dossier text, at most four
// screenshots of 256 KiB, game/ within 993 entries and 48 MiB, paths within
// 1000 bytes.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} chars) to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier not written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
