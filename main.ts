// Gobble Dash entry program (Node 22, standard library only).
//
// What it does: it gathers this repository's game/ and screenshots/
// folders into the hand-in directory and writes dossier.json there, using
// the vendored make.fun library to build the dossier. The grader runs this
// program twice in a fresh container and expects both runs to produce the
// same bytes, so the program does nothing time-dependent and nothing that
// depends on the machine it runs on.
//
// The hand-in directory is /output inside the grader. Anywhere else,
// MAKEFUN_OUTPUT_DIR stands in for it:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Two deliberate restraints, learned the hard way from an earlier entry:
// the program never removes the hand-in directory itself (it only creates
// it and fills it), and it never changes that directory's permissions —
// the grader runs as a different user and the directory is not ours, so
// either mistake fails the whole run.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const handInDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create the hand-in directory (and any parents) without touching
// anything that is already inside it.
mkdirSync(handInDir, { recursive: true });

// Copy the playable game, whole, and the screenshots beside it.
cpSync(join(repoRoot, 'game'), join(handInDir, 'game'), { recursive: true });
mkdirSync(join(handInDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(handInDir, 'screenshots'), { recursive: true });
}

// The dossier is the judge's view of the entry: the same caps the gate
// applies, so this program refuses exactly where the gate would.
writeFileSync(
  join(handInDir, 'dossier.json'),
  buildDossier(handInDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
