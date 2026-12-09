import { copyFileSync, createWriteStream, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import * as fontkit from "fontkit";
import sharp from "sharp";
import PDFDocument from "pdfkit";
import SVGtoPDF from "svg-to-pdfkit";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "..");
const r2 = (v) => Math.round(v * 100) / 100;

const C = {
  petrol: "#264854",
  orange: "#cc6600",
  dis: "#ebf4f7",
  vit: "#ffffff",
  svart: "#000000",
};

const FARGER = [
  { namn: "Petrol", hex: "#264854", roll: "Huvudfärg: logotyp, rubriker och ytor" },
  { namn: "Havsblå", hex: "#4d90a8", roll: "Linjer, detaljer och länkar på mörk bakgrund" },
  { namn: "Dis", hex: "#ebf4f7", roll: "Ljusa ytor och text på petrol" },
  { namn: "Ljus", hex: "#f2f6f8", roll: "Bakgrund" },
  { namn: "Djup", hex: "#0e1f25", roll: "Mörk bakgrund" },
  { namn: "Orange", hex: "#cc6600", roll: "Accent: markeringar, linjer och knappar" },
];

const VARIANTER = {
  farg: { box: C.petrol, check: C.orange, word: C.petrol },
  "farg-negativ": { box: C.vit, check: C.orange, word: C.vit },
  mork: { box: C.petrol, check: C.petrol, word: C.petrol },
  ljus: { box: C.vit, check: C.vit, word: C.vit },
  svart: { box: C.svart, check: C.svart, word: C.svart },
};

const BOX =
  "M26 7H11.5C7.6 7 5 9.6 5 13.5V28.5C5 32.4 7.6 35 11.5 35H26.5C30.4 35 33 32.4 33 28.5V19";
const BOX_CENTER_X = 19;
const LINJE = 4.4;

const font = fontkit.openSync(join(root, "typsnitt/Source Sans 3/SourceSans3-Medium.ttf"));
// cv04 gives the straight l without a tail.
const FEATURES = ["cv04"];

function text(str, x, y, size) {
  const scale = size / font.unitsPerEm;
  const run = font.layout(str, FEATURES);
  const out = [];
  let pen = 0;
  run.glyphs.forEach((glyph, i) => {
    const pos = run.positions[i];
    const ox = x + (pen + pos.xOffset) * scale;
    const oy = y - pos.yOffset * scale;
    const px = (gx) => ox + gx * scale;
    const py = (gy) => oy - gy * scale;
    for (const { command, args } of glyph.path.commands) {
      if (command === "moveTo") out.push({ type: "M", x: px(args[0]), y: py(args[1]) });
      else if (command === "lineTo") out.push({ type: "L", x: px(args[0]), y: py(args[1]) });
      else if (command === "quadraticCurveTo")
        out.push({ type: "Q", x1: px(args[0]), y1: py(args[1]), x: px(args[2]), y: py(args[3]) });
      else if (command === "bezierCurveTo")
        out.push({
          type: "C",
          x1: px(args[0]),
          y1: py(args[1]),
          x2: px(args[2]),
          y2: py(args[3]),
          x: px(args[4]),
          y: py(args[5]),
        });
      else if (command === "closePath") out.push({ type: "Z" });
    }
    pen += pos.xAdvance;
  });
  return out;
}

function pathData(commands) {
  let d = "";
  let px;
  let py;
  for (const c of commands) {
    if (c.type === "Z") {
      d += "Z";
      continue;
    }
    const x = r2(c.x);
    const y = r2(c.y);
    if (c.type === "M") d += `M${x} ${y}`;
    else if (c.type === "L") {
      if (x === px && y === py) continue;
      d += y === py ? `H${x}` : x === px ? `V${y}` : `L${x} ${y}`;
    } else if (c.type === "Q") d += `Q${r2(c.x1)} ${r2(c.y1)} ${x} ${y}`;
    else if (c.type === "C") d += `C${r2(c.x1)} ${r2(c.y1)} ${r2(c.x2)} ${r2(c.y2)} ${x} ${y}`;
    px = x;
    py = y;
  }
  return d;
}

function bounds(commands) {
  const xs = [];
  const ys = [];
  for (const c of commands) {
    for (const [kx, ky] of [
      ["x", "y"],
      ["x1", "y1"],
      ["x2", "y2"],
    ]) {
      if (kx in c) {
        xs.push(c[kx]);
        ys.push(c[ky]);
      }
    }
  }
  return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
}

const F = 100;
const glyphTop = (char) => (font.layout(char, FEATURES).glyphs[0].bbox.maxY / font.unitsPerEm) * F;
const CAP = glyphTop("M");
const S = CAP / (28 + LINJE);
const ICON_TY = F - CAP / 2 - 21 * S;

// The box spans the cap height, and the check's top edge ends level with the top of the l.
const TIP = (() => {
  const dx = 19.5;
  const dy = 22.5;
  const y = (F - glyphTop("l") - ICON_TY) / S + (dx / Math.hypot(dx, dy) / 2) * LINJE;
  return [r2(17.5 + (dx * (26.5 - y)) / dy), r2(y)];
})();
const CHECK = `M10.5 19.5L17.5 26.5L${TIP[0]} ${TIP[1]}`;

function iconBounds(sw) {
  const dx = TIP[0] - 17.5;
  const dy = TIP[1] - 26.5;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  return {
    x1: 5 - sw / 2,
    y1: TIP[1] - (ny * sw) / 2,
    x2: TIP[0] + (nx * sw) / 2,
    y2: 35 + sw / 2,
  };
}

function liggande() {
  const ib = iconBounds(LINJE);
  const word = text("Mantell", 37 * S + 0.15 * F, F, F);
  const wb = bounds(word);
  return {
    icon: { tx: 0, ty: r2(ICON_TY), s: r2(S * 1000) / 1000, sw: LINJE },
    word: pathData(word),
    box: {
      x1: ib.x1 * S,
      y1: Math.min(ICON_TY + ib.y1 * S, wb.y1),
      x2: wb.x2,
      y2: Math.max(F, wb.y2),
    },
  };
}

function staende() {
  const s = S * 1.35;
  const sw = r2(LINJE / 1.35);
  const ib = iconBounds(sw);
  const ty = -ib.y1 * s;
  const boxBottom = ty + (35 + sw / 2) * s;
  const probe = bounds(text("Mantell", 0, 0, F));
  const baseline = boxBottom + 0.3 * F - probe.y1;
  const word = text("Mantell", 0, baseline, F);
  const wb = bounds(word);
  const tx = (wb.x1 + wb.x2) / 2 - BOX_CENTER_X * s;
  return {
    icon: { tx: r2(tx), ty: r2(ty), s: r2(s * 1000) / 1000, sw },
    word: pathData(word),
    box: {
      x1: Math.min(wb.x1, tx + ib.x1 * s),
      y1: 0,
      x2: Math.max(wb.x2, tx + ib.x2 * s),
      y2: wb.y2,
    },
  };
}

function ikon(sw = LINJE) {
  const ib = iconBounds(sw);
  const side = Math.max(ib.x2 - ib.x1, ib.y2 - ib.y1);
  const cx = (ib.x1 + ib.x2) / 2;
  const cy = (ib.y1 + ib.y2) / 2;
  return {
    icon: { tx: 0, ty: 0, s: 1, sw },
    word: null,
    box: { x1: cx - side / 2, y1: cy - side / 2, x2: cx + side / 2, y2: cy + side / 2 },
  };
}

function ordbild() {
  const word = text("Mantell", 0, F, F);
  const wb = bounds(word);
  return { icon: null, word: pathData(word), box: { x1: wb.x1, y1: wb.y1, x2: wb.x2, y2: wb.y2 } };
}

function viewBox(b) {
  const x = Math.floor(b.x1 * 10) / 10;
  const y = Math.floor(b.y1 * 10) / 10;
  return [x, y, r2(Math.ceil((b.x2 - x) * 10) / 10), r2(Math.ceil((b.y2 - y) * 10) / 10)];
}

function iconMarkup(icon, colors) {
  const t = icon.tx || icon.ty ? `translate(${icon.tx} ${icon.ty}) ` : "";
  const sc = icon.s === 1 ? "" : `scale(${icon.s})`;
  const transform = t || sc ? ` transform="${(t + sc).trim()}"` : "";
  return `<g${transform} fill="none" stroke-width="${icon.sw}" stroke-miterlimit="10"><path d="${BOX}" stroke="${colors.box}"/><path d="${CHECK}" stroke="${colors.check}"/></g>`;
}

function svg(layout, colors) {
  const vb = viewBox(layout.box);
  const parts = [];
  if (layout.icon) parts.push(iconMarkup(layout.icon, colors));
  if (layout.word) parts.push(`<path d="${layout.word}" fill="${colors.word}"/>`);
  return {
    vb,
    markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" width="${vb[2]}" height="${vb[3]}"><title>Mantell</title>${parts.join("")}</svg>\n`,
  };
}

async function png(markup, vbWidth, width, file) {
  await sharp(Buffer.from(markup), { density: (72 * width) / vbWidth })
    .resize({ width })
    .png()
    .toFile(file);
}

async function pdf(markup, vb, widthMm, file, title) {
  const w = (widthMm / 25.4) * 72;
  const h = (w * vb[3]) / vb[2];
  const doc = new PDFDocument({
    size: [w, h],
    margin: 0,
    info: { Title: title, Author: "Mantell Logistik AB", CreationDate: new Date("2026-12-01") },
  });
  const out = createWriteStream(file);
  doc.pipe(out);
  SVGtoPDF(doc, markup, 0, 0, { width: w, height: h });
  doc.end();
  await once(out, "finish");
}

function rgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function cmyk(hex) {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k === 1) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) =>
    Math.round(v * 100),
  );
}

function ase(colors) {
  const u16 = (v) => {
    const b = Buffer.alloc(2);
    b.writeUInt16BE(v);
    return b;
  };
  const u32 = (v) => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(v);
    return b;
  };
  const f32 = (v) => {
    const b = Buffer.alloc(4);
    b.writeFloatBE(v);
    return b;
  };
  const blocks = colors.map((c) => {
    const name = `${c.namn}\0`;
    const nameBuf = Buffer.alloc(name.length * 2);
    for (let i = 0; i < name.length; i++) nameBuf.writeUInt16BE(name.charCodeAt(i), i * 2);
    const [r, g, b] = rgb(c.hex).map((v) => v / 255);
    const body = Buffer.concat([
      u16(name.length),
      nameBuf,
      Buffer.from("RGB "),
      f32(r),
      f32(g),
      f32(b),
      u16(2),
    ]);
    return Buffer.concat([u16(1), u32(body.length), body]);
  });
  return Buffer.concat([Buffer.from("ASEF"), u16(1), u16(0), u32(blocks.length), ...blocks]);
}

function tile(size, bg, colors, share) {
  const ib = iconBounds(5);
  const inner = size * share;
  const s = inner / (ib.x2 - ib.x1);
  const tx = (size - (ib.x2 - ib.x1) * s) / 2 - ib.x1 * s;
  const ty = (size - (ib.y2 - ib.y1) * s) / 2 - ib.y1 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${bg}"/>${iconMarkup({ tx: r2(tx), ty: r2(ty), s: r2(s * 1000) / 1000, sw: 5 }, colors)}</svg>`;
}

const PRINT_MM = { liggande: 150, staende: 80, ikon: 40, ordbild: 120 };
const PNG_PX = { liggande: 2400, staende: 1600, ikon: 1024, ordbild: 2400 };

async function main() {
  for (const dir of ["logotyp", "webb", "farger", "kalla"]) {
    rmSync(join(root, dir), { recursive: true, force: true });
  }
  for (const dir of ["logotyp/svg", "logotyp/png", "logotyp/pdf", "webb", "farger", "kalla"]) {
    mkdirSync(join(root, dir), { recursive: true });
  }

  const layouts = { liggande: liggande(), staende: staende(), ikon: ikon(), ordbild: ordbild() };

  for (const [name, layout] of Object.entries(layouts)) {
    for (const [variant, colors] of Object.entries(VARIANTER)) {
      const base = `mantell-${name}-${variant}`;
      const { vb, markup } = svg(layout, colors);
      writeFileSync(join(root, "logotyp/svg", `${base}.svg`), markup);
      await png(markup, vb[2], PNG_PX[name], join(root, "logotyp/png", `${base}.png`));
      await pdf(
        markup,
        vb,
        PRINT_MM[name],
        join(root, "logotyp/pdf", `${base}.pdf`),
        `Mantell, ${name}, ${variant}`,
      );
    }
  }

  const fav = ikon(5.4);
  const favVb = viewBox(fav.box);
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${favVb.join(" ")}">
  <style>
    g { stroke: ${C.petrol}; }
    @media (prefers-color-scheme: dark) { g { stroke: ${C.dis}; } }
  </style>
  <g fill="none" stroke-width="5.4" stroke-miterlimit="10"><path d="${BOX}"/><path d="${CHECK}"/></g>
</svg>
`;
  writeFileSync(join(root, "webb/favicon.svg"), favicon);

  const color = VARIANTER.mork;
  for (const [file, size] of [
    ["apple-touch-icon.png", 180],
    ["ikon-192.png", 192],
    ["ikon-512.png", 512],
  ]) {
    await sharp(Buffer.from(tile(size, C.vit, color, 0.62)))
      .png()
      .toFile(join(root, "webb", file));
  }

  const og = svg(layouts.liggande, VARIANTER.ljus);
  const ogWidth = 620;
  const ogHeight = (ogWidth * og.vb[3]) / og.vb[2];
  const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="${C.petrol}"/><svg x="${r2((1200 - ogWidth) / 2)}" y="${r2((630 - ogHeight) / 2)}" width="${ogWidth}" height="${r2(ogHeight)}" viewBox="${og.vb.join(" ")}">${og.markup.replace(/^<svg[^>]*>|<\/svg>\n$/g, "")}</svg></svg>`;
  await sharp(Buffer.from(ogSvg)).png().toFile(join(root, "webb/og-bild.png"));

  const sig = svg(layouts.liggande, VARIANTER.mork);
  await png(
    sig.markup,
    sig.vb[2],
    Math.round((88 * sig.vb[2]) / sig.vb[3]),
    join(root, "webb/epost-logotyp.png"),
  );

  const palette = FARGER.map((c) => ({ ...c, rgb: rgb(c.hex), cmyk: cmyk(c.hex) }));
  writeFileSync(join(root, "farger/farger.json"), `${JSON.stringify(palette, null, 2)}\n`);
  writeFileSync(
    join(root, "farger/farger.css"),
    `:root {\n${palette.map((c) => `  --mantell-${c.namn.toLowerCase().replace("å", "a")}: ${c.hex};`).join("\n")}\n}\n`,
  );
  writeFileSync(join(root, "farger/mantell.ase"), ase(palette));

  const l = layouts.liggande;
  writeFileSync(
    join(root, "kalla/logotyp.json"),
    `${JSON.stringify({ viewBox: viewBox(l.box).join(" "), icon: l.icon, box: BOX, check: CHECK, word: l.word }, null, 2)}\n`,
  );

  copyFileSync(join(root, "webb/favicon.svg"), join(site, "public/favicon.svg"));
  copyFileSync(join(root, "webb/apple-touch-icon.png"), join(site, "public/apple-touch-icon.png"));
  copyFileSync(join(root, "webb/og-bild.png"), join(site, "public/og-bild.png"));
  mkdirSync(join(site, "public/epost"), { recursive: true });
  copyFileSync(join(root, "webb/epost-logotyp.png"), join(site, "public/epost/mantell.png"));

  console.log(`Klart. Source Sans 3 Medium, bock till ${TIP.join(" ")}.`);
}

await main();
