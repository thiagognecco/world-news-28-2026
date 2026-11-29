import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const COLS = 4;
const ROWS = 11;
const BASELINE = 6;

// Rows 0–6 are cap height. Lowercase sits on rows 2–6. Rows 7–10 drop below the baseline.
const FONT = {
  " ": ["....", "....", "....", "....", "....", "....", "....", "....", "....", "....", "...."],
  A: [".#..", "#.#.", "#.#.", "###.", "#.#.", "#.#.", "#.#.", "....", "....", "....", "...."],
  B: ["##..", "#.#.", "#.#.", "##..", "#.#.", "#.#.", "##..", "....", "....", "....", "...."],
  C: [".##.", "#...", "#...", "#...", "#...", "#...", ".##.", "....", "....", "....", "...."],
  D: ["##..", "#.#.", "#.#.", "#.#.", "#.#.", "#.#.", "##..", "....", "....", "....", "...."],
  E: ["###.", "#...", "#...", "##..", "#...", "#...", "###.", "....", "....", "....", "...."],
  F: ["###.", "#...", "#...", "##..", "#...", "#...", "#...", "....", "....", "....", "...."],
  G: [".##.", "#...", "#...", "#.##", "#.#.", "#.#.", ".##.", "....", "....", "....", "...."],
  H: ["#.#.", "#.#.", "#.#.", "###.", "#.#.", "#.#.", "#.#.", "....", "....", "....", "...."],
  I: ["###.", ".#..", ".#..", ".#..", ".#..", ".#..", "###.", "....", "....", "....", "...."],
  J: [".##.", "..#.", "..#.", "..#.", "..#.", "#.#.", ".#..", "....", "....", "....", "...."],
  K: ["#.#.", "#.#.", "##..", "#...", "##..", "#.#.", "#.#.", "....", "....", "....", "...."],
  L: ["#...", "#...", "#...", "#...", "#...", "#...", "###.", "....", "....", "....", "...."],
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#", ".....", ".....", ".....", "....."],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#", ".....", ".....", ".....", "....."],
  O: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##.", "....", "....", "....", "...."],
  P: ["##..", "#.#.", "#.#.", "##..", "#...", "#...", "#...", "....", "....", "....", "...."],
  Q: [".##.", "#..#", "#..#", "#..#", "#.#.", ".#.#", "..#.", "....", "....", "....", "...."],
  R: ["##..", "#.#.", "#.#.", "##..", "#.#.", "#.#.", "#..#", "....", "....", "....", "...."],
  S: [".##.", "#...", "#...", ".##.", "...#", "...#", ".##.", "....", "....", "....", "...."],
  T: ["###.", ".#..", ".#..", ".#..", ".#..", ".#..", ".#..", "....", "....", "....", "...."],
  U: ["#..#", "#..#", "#..#", "#..#", "#..#", "#..#", ".##.", "....", "....", "....", "...."],
  V: ["#...#", "#...#", ".#.#.", ".#.#.", "..#..", "..#..", "..#..", ".....", ".....", ".....", "....."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", "#.#.#", ".....", ".....", ".....", "....."],
  X: ["#..#", "#..#", ".##.", ".#..", ".##.", "#..#", "#..#", "....", "....", "....", "...."],
  Y: ["#..#", "#..#", "#.#.", ".#..", ".#..", ".#..", ".#..", "....", "....", "....", "...."],
  Z: ["###.", "...#", "..#.", ".#..", "#...", "#...", "###.", "....", "....", "....", "...."],
  a: ["....", "....", ".##.", "...#", "#..#", "#..#", ".###", "....", "....", "....", "...."],
  b: ["#...", "#...", "###.", "#..#", "#..#", "#..#", "##..", "....", "....", "....", "...."],
  c: ["....", "....", ".##.", "#...", "#...", "#...", ".##.", "....", "....", "....", "...."],
  d: ["...#", "...#", ".##.", "#..#", "#..#", "#..#", ".###", "....", "....", "....", "...."],
  e: ["....", "....", ".##.", "#..#", "####", "#...", ".##.", "....", "....", "....", "...."],
  f: [".#..", "#...", "##..", ".#..", ".#..", ".#..", ".#..", "....", "....", "....", "...."],
  g: ["....", "....", ".##.", "#..#", "#..#", ".###", "...#", "...#", "...#", ".##.", "#..."],
  h: ["#...", "#...", "###.", "#..#", "#..#", "#..#", "#..#", "....", "....", "....", "...."],
  i: [".#..", "....", ".#..", ".#..", ".#..", ".#..", ".#..", "....", "....", "....", "...."],
  j: ["..#.", "....", "..#.", "..#.", "..#.", "..#.", "..#.", "..#.", "..#.", "#.#.", ".#.."],
  k: ["#...", "#...", "#.#.", "##..", "#.#.", "#.#.", "#..#", "....", "....", "....", "...."],
  l: [".#..", ".#..", ".#..", ".#..", ".#..", ".#..", "..#.", "....", "....", "....", "...."],
  m: [".....", ".....", "#.#.#", "##.##", "#.#.#", "#...#", "#...#", ".....", ".....", ".....", "....."],
  n: ["....", "....", "###.", "#..#", "#..#", "#..#", "#..#", "....", "....", "....", "...."],
  o: ["....", "....", ".##.", "#..#", "#..#", "#..#", ".##.", "....", "....", "....", "...."],
  p: ["....", "....", "###.", "#..#", "#..#", "#..#", "##..", "#...", "#...", "#...", "#..."],
  q: ["....", "....", ".##.", "#..#", "#..#", "#..#", ".###", "...#", "...#", "...#", "...#"],
  r: ["....", "....", "#.#.", "##..", "#...", "#...", "#...", "....", "....", "....", "...."],
  s: ["....", "....", ".###", "#...", ".##.", "...#", "###.", "....", "....", "....", "...."],
  t: [".#..", ".#..", "###.", ".#..", ".#..", ".#..", "..#.", "....", "....", "....", "...."],
  u: ["....", "....", "#..#", "#..#", "#..#", "#..#", ".###", "....", "....", "....", "...."],
  v: [".....", ".....", "#...#", ".#.#.", ".#.#.", "..#..", "..#..", ".....", ".....", ".....", "....."],
  w: [".....", ".....", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".....", ".....", ".....", "....."],
  x: ["....", "....", "#..#", ".##.", ".#..", ".##.", "#..#", "....", "....", "....", "...."],
  y: ["....", "....", "#..#", "#..#", ".##.", "..#.", "..#.", "..#.", "..#.", ".#..", "#..."],
  z: ["....", "....", "###.", "..#.", ".#..", "#...", "###.", "....", "....", "....", "...."],
  "0": [".##.", "#..#", "#.##", "#..#", "##.#", "#..#", ".##.", "....", "....", "....", "...."],
  "1": [".#..", "##..", ".#..", ".#..", ".#..", ".#..", "###.", "....", "....", "....", "...."],
  "2": ["###.", "...#", "...#", ".##.", "#...", "#...", "###.", "....", "....", "....", "...."],
  "3": ["###.", "...#", "...#", ".##.", "...#", "...#", "###.", "....", "....", "....", "...."],
  "4": ["#..#", "#..#", "#..#", "###.", "...#", "...#", "...#", "....", "....", "....", "...."],
  "5": ["###.", "#...", "#...", "##..", "...#", "...#", "###.", "....", "....", "....", "...."],
  "6": [".##.", "#...", "#...", "##..", "#..#", "#..#", ".##.", "....", "....", "....", "...."],
  "7": ["###.", "...#", "...#", "..#.", ".#..", ".#..", ".#..", "....", "....", "....", "...."],
  "8": [".##.", "#..#", "#..#", ".##.", "#..#", "#..#", ".##.", "....", "....", "....", "...."],
  "9": [".##.", "#..#", "#..#", ".###", "...#", "...#", ".##.", "....", "....", "....", "...."],
  ".": ["....", "....", "....", "....", "....", "....", ".#..", "....", "....", "....", "...."],
  ",": ["....", "....", "....", "....", "....", "....", ".#..", ".#..", "#...", "....", "...."],
  ":": ["....", "....", ".#..", "....", "....", ".#..", "....", "....", "....", "....", "...."],
  ";": ["....", "....", ".#..", "....", "....", ".#..", ".#..", "#...", "....", "....", "...."],
  "'": [".#..", ".#..", "#...", "....", "....", "....", "....", "....", "....", "....", "...."],
  "-": ["....", "....", "....", "....", "###.", "....", "....", "....", "....", "....", "...."],
  "(": [".#..", "#...", "#...", "#...", "#...", "#...", ".#..", "....", "....", "....", "...."],
  ")": ["..#.", "...#", "...#", "...#", "...#", "...#", "..#.", "....", "....", "....", "...."],
  ñ: ["#.#.", "....", "###.", "#..#", "#..#", "#..#", "#..#", "....", "....", "....", "...."],
  Ñ: ["#.#.", ".#.#", "##.#", "#.##", "#..#", "#..#", "#..#", "....", "....", "....", "...."],
  í: ["..#.", ".#..", "..#.", "..#.", "..#.", "..#.", "..#.", "....", "....", "....", "...."],
  Í: [".#..", "#...", "###.", ".#..", ".#..", ".#..", "###.", "....", "....", "....", "...."],
};

const INK = "#16140F";
const PAPER = "#F4F1EA";
const NAVY = "#0C2340";
const GOLD = "#E2B657";
const CREAM = "#F3E2B4";
const SOURCE = "#3E4A57";
const BANDS = ["#F7F4EE", "#EFEAE1", "#F7F4EE", "#EFEAE1", "#F7F4EE"];
const BARS = ["#9C2F2F", "#0F6E6B", "#1E7A46", "#C4511A", "#1D4E89"];

function checkFontTable() {
  const need =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" +
    " .,;:'-()ñÑíÍ";
  for (const ch of need) {
    if (ch === " ") continue;
    const rows = FONT[ch];
    if (!rows) throw new Error("Missing glyph for " + ch);
    if (rows.length !== ROWS) throw new Error("Row count for " + ch);
    const width = rows[0].length;
    if (width < 4 || width > 5) throw new Error("Width of " + ch);
    for (const row of rows) {
      if (row.length !== width) throw new Error("Uneven width of " + ch);
      if (/[^#.]/.test(row)) throw new Error("Bad pixel in " + ch);
    }
  }
}

function bounds(ch) {
  let min = 5;
  let max = -1;
  for (const row of FONT[ch]) {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === "#") {
        if (c < min) min = c;
        if (c > max) max = c;
      }
    }
  }
  if (max < 0) return { min: 0, max: -1 };
  return { min, max };
}

function advanceOf(ch, scale) {
  if (ch === " ") return 3 * scale;
  const box = bounds(ch);
  return (box.max - box.min + 2) * scale;
}

function hasDescender(ch) {
  return FONT[ch].slice(BASELINE + 1).some((row) => row.includes("#"));
}

function ascii(text) {
  const lines = Array.from({ length: ROWS }, () => "");
  for (const ch of text) {
    const rows = FONT[ch];
    if (!rows) throw new Error("No glyph to preview: " + ch);
    for (let r = 0; r < ROWS; r++) lines[r] += rows[r].replaceAll(".", " ") + " ";
  }
  return lines.join("\n");
}

function assertFontShapes() {
  for (const ch of ["g", "j", "p", "q", "y", ","]) {
    if (!hasDescender(ch)) throw new Error(ch + " does not descend below the baseline");
  }
  for (const ch of ["a", "n", "o", "e", "u", "b", "d"]) {
    if (hasDescender(ch)) throw new Error(ch + " should sit on the baseline");
  }
  if (FONT.g.join() === FONT.n.join() || FONT.g.join() === FONT.a.join()) {
    throw new Error("g is not distinct from n or a");
  }
  const bowl = FONT.g[2] + FONT.g[3] + FONT.g[4];
  if (!bowl.includes("#") || !bowl.includes(".")) throw new Error("g is missing an open bowl");
  const hook = FONT.g[9] + FONT.g[10];
  if (!hook.includes("#")) throw new Error("g is missing its hook");
  if (FONT.g[10][0] !== "#") throw new Error("g hook should curl to the left");
  const distinct = [
    ["a", "e"], ["a", "o"], ["a", "c"], ["a", "g"], ["m", "n"], ["m", "h"],
    ["w", "v"], ["w", "u"], ["M", "N"], ["W", "V"], ["b", "d"], ["p", "q"], ["c", "e"],
  ];
  for (const [left, right] of distinct) {
    if (FONT[left].join() === FONT[right].join()) throw new Error(left + " is the same glyph as " + right);
  }
  if (FONT.a[3] !== "...#" || FONT.a[4] !== "#..#" || FONT.a[6] !== ".###") {
    throw new Error("a is missing its right stem and lower bowl");
  }
  if (FONT.a.some((row) => row === "####")) throw new Error("a uses e's crossbar");
  if (!FONT.e.some((row) => row === "####") || FONT.e[5][3] !== ".") {
    throw new Error("e is missing an open crossbar");
  }
  if (FONT.m[2] !== "#.#.#" || FONT.n[2][1] !== "#") throw new Error("m and n stems are swapped");
  if (FONT.w[6] !== "#.#.#" || FONT.v[6] !== "..#..") throw new Error("w and v feet are swapped");
  if (FONT.W[6] !== "#.#.#" || FONT.M[2] !== "#.#.#" || FONT.N[1] !== "##..#") {
    throw new Error("uppercase M, N, or W stems collapsed");
  }
  const samples = [
    "The quick brown fox jumps over the lazy dog",
    "Afghanistan",
    "Taiwan",
    "Albania",
    "mining",
    "Flooding",
    "resign",
    "sovereignty",
    "Saturday",
    "water",
    "some",
    "from",
    "won",
    "El Niño",
  ];
  console.log("FONT CHECK");
  for (const sample of samples) {
    for (const ch of sample) {
      if (ch !== " " && !FONT[ch]) throw new Error("Missing glyph in sample: " + ch);
    }
    console.log("--- " + sample);
    console.log(ascii(sample));
  }
  console.log("FONT CHECK PASS");
}

function hex(color) {
  return [
    Number.parseInt(color.slice(1, 3), 16),
    Number.parseInt(color.slice(3, 5), 16),
    Number.parseInt(color.slice(5, 7), 16),
  ];
}

function textWidth(text, scale) {
  if (!text) return 0;
  let w = 0;
  for (const ch of text) w += advanceOf(ch, scale);
  return w - scale;
}

function wrap(text, maxWidth, scale) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (textWidth(trial, scale) <= maxWidth) line = trial;
    else {
      if (!line) throw new Error("Word does not fit: " + word);
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

class Canvas {
  constructor(w, h, bg) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
    this.fillRect(0, 0, w, h, bg);
  }

  fillRect(x, y, w, h, color) {
    const c = typeof color === "string" ? hex(color) : color;
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(this.w, x + w);
    const y1 = Math.min(this.h, y + h);
    for (let yy = y0; yy < y1; yy++) {
      let i = (yy * this.w + x0) * 3;
      for (let xx = x0; xx < x1; xx++) {
        this.px[i++] = c[0];
        this.px[i++] = c[1];
        this.px[i++] = c[2];
      }
    }
  }

  glyph(ch, x, y, scale, color) {
    if (ch === " ") return;
    const rows = FONT[ch];
    if (!rows) throw new Error("Cannot draw missing glyph: " + ch);
    const box = bounds(ch);
    const c = hex(color);
    const origin = x - box.min * scale;
    for (let r = 0; r < ROWS; r++) {
      for (let col = box.min; col <= box.max; col++) {
        if (rows[r][col] !== "#") continue;
        this.fillRect(origin + col * scale, y + r * scale, scale, scale, c);
      }
    }
  }

  text(str, x, y, scale, color) {
    let cursor = x;
    for (const ch of str) {
      this.glyph(ch, cursor, y, scale, color);
      cursor += advanceOf(ch, scale);
    }
  }

  centered(str, y, scale, color) {
    const w = textWidth(str, scale);
    if (w > this.w - 24) throw new Error("Header does not fit: " + str + " (" + w + "px)");
    this.text(str, Math.floor((this.w - w) / 2), y, scale, color);
  }
}

function drawPoster(data) {
  const W = 1024;
  const H = 1024;
  const HEADER = 250;
  const BLOCK = 154;
  const canvas = new Canvas(W, H, PAPER);
  canvas.fillRect(0, 0, W, HEADER, NAVY);
  canvas.centered("WORLD NEWS", 8, 3, GOLD);
  canvas.centered(data.weekday.toUpperCase(), 36, 12, "#F7F4EE");
  canvas.centered(data.date.toUpperCase(), 128, 12, "#FFFFFF");
  canvas.centered(data.weekday + ", " + data.date, 216, 2, CREAM);
  canvas.fillRect(0, 242, W, 8, GOLD);

  const textX = 32;
  const textRight = W - 20;
  const maxW = textRight - textX;
  const bodyScale = 2;
  const pitch = 26;

  data.stories.forEach((story, index) => {
    const y = HEADER + index * BLOCK;
    canvas.fillRect(0, y, W, BLOCK - 6, BANDS[index]);
    canvas.fillRect(0, y, 14, BLOCK - 6, BARS[index]);
    const regionY = y + 8;
    canvas.text(story.region, textX, regionY, 4, BARS[index]);
    const sources = story.sources.join(", ");
    canvas.text(sources, textRight - textWidth(sources, 2), regionY + 10, 2, SOURCE);
    const lines = wrap(story.text, maxW, bodyScale);
    if (lines.length < 2 || lines.length > 3) {
      throw new Error(story.region + " wrapped to " + lines.length + " lines");
    }
    const bodyTop = y + 58;
    const bodyBottom = bodyTop + (lines.length - 1) * pitch + ROWS * bodyScale;
    if (bodyTop < regionY + ROWS * 4 + 4) {
      throw new Error(story.region + " body overlaps the region name");
    }
    if (bodyBottom > y + BLOCK - 8) {
      throw new Error(story.region + " text overflows its block");
    }
    console.log(story.region + ": " + lines.length + " lines");
    lines.forEach((line, li) => {
      canvas.text(line, textX, bodyTop + li * pitch, bodyScale, INK);
    });
  });
  return canvas;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const name = Buffer.from(type, "ascii");
  const body = Buffer.concat([name, data]);
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), 8 + data.length);
  return out;
}

function writePng(canvas, file) {
  const stride = 1 + canvas.w * 3;
  const raw = Buffer.alloc(canvas.h * stride);
  for (let y = 0; y < canvas.h; y++) {
    const row = y * stride;
    raw[row] = 0;
    Buffer.from(canvas.px.subarray(y * canvas.w * 3, (y + 1) * canvas.w * 3)).copy(raw, row + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(canvas.w, 0);
  ihdr.writeUInt32BE(canvas.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}

function main() {
  checkFontTable();
  assertFontShapes();
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "stories.json"), "utf8"));
  const used = data.stories
    .map((story) => story.region + " " + story.sources.join(", ") + " " + story.text)
    .join(" ") + " " + data.weekday + " " + data.date;
  for (const ch of used) {
    if (ch !== " " && !FONT[ch]) throw new Error("Story uses a missing glyph: " + ch);
  }
  const canvas = drawPoster(data);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR
    ? path.resolve(process.env.MAKEFUN_OUTPUT_DIR)
    : path.join(ROOT, "output");
  const outFile = path.join(outDir, "entry.png");
  writePng(canvas, outFile);
  const buf = fs.readFileSync(outFile);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.subarray(0, 8).equals(sig)) throw new Error("Refusing output: not a PNG signature");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== canvas.w || height !== canvas.h) throw new Error("Refusing output: PNG size mismatch");
  if (width > 1024 || height > 1024) throw new Error("Refusing output: image is over 1024 pixels");
  if (buf.length > 1024 * 1024) throw new Error("Refusing output: PNG is over 1 MiB (" + buf.length + " bytes)");
  console.log(outFile);
  console.log(width + "x" + height);
  console.log(buf.length + " bytes");
}

main();
