// The Last Light of Gull Rock — submission packer.
//
// This script is the entrypoint for the make.fun point-and-click bounty.
// It takes the finished game and its screenshots out of this repository,
// lays them down in the hand-in folder, and asks the dossier library to
// describe them in the dossier.json the judge reads. Nothing here fetches
// anything from the network and nothing here is installed: only the Node
// standard library.
//
// Run it by hand with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier, DossierError } from './vendor/makefun-game.ts';

// Where the finished entry lands. The grader supplies MAKEFUN_OUTPUT_DIR;
// running by hand without it lands in /output, the same place the grader
// looks. A relative value is read against the current working directory.
const handInDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The two folders this repository hands in, and the dossier file name.
const GAME_FOLDER = 'game';
const SHOTS_FOLDER = 'screenshots';
const DOSSIER_FILE = 'dossier.json';

// The dossier house's caps for this bounty: the text budget, how many
// screenshots and how large each may be, and how much game the entry may
// hold. They match the house game gate, so a dossier built here is the one
// the gate rebuilds and compares byte for byte.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

// The folder this file lives in is the repository root: main.ts sits at
// the top of the repo, next to game/ and screenshots/.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// Replace whatever is already in the hand-in folder for one of the two
// input folders with a fresh copy from the repository, so a stale file
// from an earlier run can never leak into the submission.
function refreshFolder(name: string): void {
  const target = join(handInDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(repoRoot, name), target, { recursive: true });
}

function packEntry(): void {
  mkdirSync(handInDir, { recursive: true });

  for (const folder of [GAME_FOLDER, SHOTS_FOLDER]) {
    if (!existsSync(join(repoRoot, folder))) {
      throw new Error(`packEntry: ${folder}/ is missing from ${repoRoot}`);
    }
    refreshFolder(folder);
  }

  // buildDossier reads game/ and screenshots/ out of the hand-in folder
  // and writes the dossier the judge reads. If it refuses, print why and
  // fail: a dossier that cannot be built here cannot be graded there.
  try {
    writeFileSync(join(handInDir, DOSSIER_FILE), buildDossier(handInDir, DOSSIER_CAPS));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  console.log(`main.ts: packed ${GAME_FOLDER}/, ${SHOTS_FOLDER}/ and ${DOSSIER_FILE} into ${handInDir}`);
}

packEntry();
