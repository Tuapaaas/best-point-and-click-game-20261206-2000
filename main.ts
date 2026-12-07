// The Last Light of Gull Rock — hand-in program (harness program/v1).
// Copies game/ and screenshots/ beside this file into the output directory
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22, standard library only. Runs twice and writes the same bytes both times.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function emptyDirectory(dir: string): void {
  // Never remove the directory itself (the grader mounts it); clear only its contents.
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function checkBeside(name: string): string {
  const p = join(here, name);
  if (!existsSync(p) || !statSync(p).isDirectory()) {
    throw new Error(`${name}/ is missing beside main.ts`);
  }
  return p;
}

function listRefusals(err: DossierError): string[] {
  const lines: string[] = [err.message];
  if (err.limit) lines.push(`limit: ${err.limit}`);
  return lines;
}

function main(): void {
  const gameDir = checkBeside('game');
  const shotsDir = checkBeside('screenshots');
  mkdirSync(outDir, { recursive: true });
  emptyDirectory(outDir);
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      for (const line of listRefusals(err)) console.error(`dossier refused: ${line}`);
      process.exit(1);
    }
    throw err;
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const gameCount = readdirSync(join(outDir, 'game')).length;
  const shotCount = readdirSync(join(outDir, 'screenshots')).length;
  console.log(`wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes; game entries: ${gameCount}, screenshots: ${shotCount})`);
}

main();
