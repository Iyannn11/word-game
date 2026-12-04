// Letterfall — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun
// library. The grader runs it with a read-only repository and a writable
// output directory; outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Before anything is copied, every screenshot is checked against the
// gate's own limits (3–4 images, at most 256 KiB each, long side at most
// 1280 px, short side at least 480 px), so a bad screenshot fails here
// with a readable message instead of failing the gate silently.
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The repository root: the grader hands it in as MAKEFUN_BOT_DIR; a
// local run falls back to the directory this file lives in.
const botDir = process.env.MAKEFUN_BOT_DIR ?? fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's screenshot limits, in the same numbers the rules print.
const SHOT_MAX_COUNT = 4;
const SHOT_MIN_COUNT = 3;
const SHOT_MAX_BYTES = 256 * 1024;
const SHOT_MAX_LONG_SIDE = 1280;
const SHOT_MIN_SHORT_SIDE = 480;

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

/** Width and height from a PNG's IHDR chunk or a JPEG's first SOF marker. */
function imageSize(bytes: Buffer, name: string): { width: number; height: number } {
  if (bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    if (bytes.length < 33 || bytes.toString('ascii', 12, 16) !== 'IHDR') {
      fail(`screenshots/${name}: a PNG with no IHDR chunk`);
    }
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.subarray(0, 3).equals(JPEG_MAGIC)) {
    // Walk JPEG segments until a Start-Of-Frame marker (0xC0–0xCF, minus
    // the restart and DHT/JPG markers) gives the dimensions.
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) fail(`screenshots/${name}: a JPEG with a broken segment`);
      const marker = bytes[offset + 1];
      const length = bytes.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: bytes.readUInt16BE(offset + 7), height: bytes.readUInt16BE(offset + 5) };
      }
      offset += 2 + length;
    }
    fail(`screenshots/${name}: a JPEG with no frame to measure`);
  }
  fail(`screenshots/${name}: neither a PNG nor a JPEG`);
}

/** Every screenshot in name order, checked and measured. */
function checkScreenshots(dir: string): { name: string; bytes: number; width: number; height: number }[] {
  if (!existsSync(dir)) fail('screenshots/ is missing');
  const names = readdirSync(dir)
    .filter((name) => !name.startsWith('.') && lstatSync(join(dir, name)).isFile())
    .sort();
  if (names.length < SHOT_MIN_COUNT || names.length > SHOT_MAX_COUNT) {
    fail(`screenshots/ holds ${names.length} image(s), need ${SHOT_MIN_COUNT}–${SHOT_MAX_COUNT}`);
  }
  const checked = [];
  for (const name of names) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      fail(`screenshots/${name}: a name is letters, digits and . _ -, not starting with . or -`);
    }
    const bytes = readFileSync(join(dir, name));
    if (bytes.length > SHOT_MAX_BYTES) {
      fail(`screenshots/${name} is ${bytes.length} bytes (max ${SHOT_MAX_BYTES})`);
    }
    const { width, height } = imageSize(bytes, name);
    const longSide = Math.max(width, height);
    const shortSide = Math.min(width, height);
    if (longSide > SHOT_MAX_LONG_SIDE) {
      fail(`screenshots/${name} is ${width}x${height} (long side max ${SHOT_MAX_LONG_SIDE})`);
    }
    if (shortSide < SHOT_MIN_SHORT_SIDE) {
      fail(`screenshots/${name} is ${width}x${height} (short side min ${SHOT_MIN_SHORT_SIDE})`);
    }
    checked.push({ name, bytes: bytes.length, width, height });
  }
  return checked;
}

/** Copy one tree file by file, in sorted name order, so two runs of this
 *  program lay down the same bytes in the same order. */
function copyTreeSorted(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  const entries = readdirSync(from, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
  for (const entry of entries) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) copyTreeSorted(source, target);
    else if (entry.isFile()) copyFileSync(source, target);
    else fail(`${source}: game/ holds plain files and directories only`);
  }
}

const gameDir = join(botDir, 'game');
const shotsDir = join(botDir, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) fail('game/index.html is missing');

const shots = checkScreenshots(shotsDir);
console.log(`main.ts: ${shots.length} screenshots checked (${shots.map((s) => `${s.name} ${s.width}x${s.height}`).join(', ')})`);

mkdirSync(outDir, { recursive: true });
copyTreeSorted(gameDir, join(outDir, 'game'));
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
for (const shot of shots) copyFileSync(join(shotsDir, shot.name), join(outDir, 'screenshots', shot.name));

// The caps the gate itself uses for a game entry.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: SHOT_MAX_COUNT, max_bytes: SHOT_MAX_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
} catch (err) {
  if (err instanceof DossierError) fail(`no dossier.json written: ${err.message}`);
  throw err;
}
console.log(`main.ts: wrote ${join(outDir, 'dossier.json')} (${shots.length} screenshots, game/ copied)`);
