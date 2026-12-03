// Letterfall hand-in: copy game/ and screenshots/ to the output directory
// and write the dossier buildDossier builds from them.
// Runs under Node 22 with no install and no network: standard library only,
// erasable TypeScript only. /bot (this repository) is read-only; /output is
// writable. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps, exactly as the bounty states them: game/ at most 993
// files and directories and 48 MiB, screenshots at most 4 images of at most
// 256 KiB, and the dossier text at most 160 KiB.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), {
  recursive: true,
});
writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
