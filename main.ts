// Aurora Post entry builder: stage game/ and screenshots/ into the
// output folder, then let the vendored kit describe the staging as
// dossier.json. Caps: 163840 bytes of readable source text, at most
// 4 screenshots of 262144 bytes each, 993 staged files, 50331648
// staged bytes in total.
import {
  cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.cwd(), process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

function stage(src: string, dst: string): number {
  mkdirSync(dst, { recursive: true });
  let n = 0;
  for (const e of readdirSync(src, { withFileTypes: true })) {
    const a = join(src, e.name);
    const b = join(dst, e.name);
    if (e.isDirectory()) n += stage(a, b);
    else if (e.isFile()) { cpSync(a, b); n += 1; }
    else throw new Error(`Cannot stage ${a}`);
  }
  return n;
}

for (const name of ["game", "screenshots"]) {
  const p = join(root, name);
  if (!existsSync(p) || !statSync(p).isDirectory()) throw new Error(`Missing ${p}`);
}
mkdirSync(out, { recursive: true });
for (const stale of ["game", "screenshots", "dossier.json"]) {
  rmSync(join(out, stale), { recursive: true, force: true });
}
const gameFiles = stage(join(root, "game"), join(out, "game"));
const shotFiles = stage(join(root, "screenshots"), join(out, "screenshots"));
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`Staged ${gameFiles} game files, ${shotFiles} screenshots, dossier ${Buffer.byteLength(dossier)} bytes`);
