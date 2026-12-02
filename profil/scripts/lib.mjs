import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";
import sharp from "sharp";
import JSZip from "jszip";
import { company as foretag, team } from "../../src/data/team.ts";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const site = join(root, "..");

export const C = {
  petrol: "#264854",
  havsbla: "#4d90a8",
  dis: "#ebf4f7",
  ljus: "#f2f6f8",
  djup: "#0e1f25",
  orange: "#cc6600",
  ink: "#0b1c22",
  text: "#13303a",
  dampad: "#476570",
  linje: "#d3dee2",
  vit: "#ffffff",
  svart: "#000000",
};

export const DIAGRAM = ["#264854", "#cc6600", "#4d90a8", "#9dc2cf", "#e0a366", "#7f9aa3"];

export const FARGER = JSON.parse(readFileSync(join(root, "farger/farger.json"), "utf8"));
export const cmykAv = (hex) =>
  FARGER.find((f) => f.hex.toLowerCase() === hex.toLowerCase())?.cmyk ?? null;

export const OFFICE_FONT = "Source Sans Pro";
export const WEBB = "mantell.se";
export const company = { ...foretag, web: WEBB, ort: foretag.address.split(", ").pop() };
export { team };

const ss3 = (vikt) => join(root, "typsnitt/Source Sans 3", `SourceSans3-${vikt}.ttf`);
export const FONTFILER = {
  light: ss3("Light"),
  regular: ss3("Regular"),
  italic: ss3("It"),
  medium: ss3("Medium"),
  semibold: ss3("Semibold"),
  bold: ss3("Bold"),
};

const fonts = {};
const font = (vikt) => (fonts[vikt] ??= fontkit.openSync(FONTFILER[vikt]));

const r2 = (v) => Math.round(v * 100) / 100;

export function textBredd(str, size, vikt = "regular", spar = 0) {
  const f = font(vikt);
  const run = f.layout(str);
  const adv = run.positions.reduce((s, p) => s + p.xAdvance, 0);
  return (adv * size) / f.unitsPerEm + spar * size * Math.max(0, run.glyphs.length - 1);
}

export function textPath(str, x, y, size, { vikt = "regular", ankare = "start", spar = 0 } = {}) {
  const f = font(vikt);
  const scale = size / f.unitsPerEm;
  const run = f.layout(str);
  const bredd = textBredd(str, size, vikt, spar);
  let pen = x - (ankare === "middle" ? bredd / 2 : ankare === "end" ? bredd : 0);
  let d = "";
  run.glyphs.forEach((glyph, i) => {
    const pos = run.positions[i];
    const ox = pen + pos.xOffset * scale;
    const oy = y - pos.yOffset * scale;
    const p = (gx, gy) => `${r2(ox + gx * scale)} ${r2(oy - gy * scale)}`;
    for (const { command, args: a } of glyph.path.commands) {
      if (command === "moveTo") d += `M${p(a[0], a[1])}`;
      else if (command === "lineTo") d += `L${p(a[0], a[1])}`;
      else if (command === "quadraticCurveTo") d += `Q${p(a[0], a[1])} ${p(a[2], a[3])}`;
      else if (command === "bezierCurveTo")
        d += `C${p(a[0], a[1])} ${p(a[2], a[3])} ${p(a[4], a[5])}`;
      else if (command === "closePath") d += "Z";
    }
    pen += pos.xAdvance * scale + spar * size;
  });
  return d;
}

export function text(str, x, y, size, fill, opts = {}) {
  return `<path d="${textPath(str, x, y, size, opts)}" fill="${fill}"/>`;
}

export function rader(str, size, max, vikt = "regular") {
  const ut = [];
  let rad = "";
  for (const ord of str.split(" ")) {
    const test = rad ? `${rad} ${ord}` : ord;
    if (rad && textBredd(test, size, vikt) > max) {
      ut.push(rad);
      rad = ord;
    } else rad = test;
  }
  if (rad) ut.push(rad);
  return ut;
}

export function stycke(str, x, y, size, fill, { max = Infinity, radavstand = 1.25, ...opts } = {}) {
  return rader(str, size, max, opts.vikt)
    .map((rad, i) => text(rad, x, y + i * size * radavstand, size, fill, opts))
    .join("");
}

export const BOX =
  "M26 7H11.5C7.6 7 5 9.6 5 13.5V28.5C5 32.4 7.6 35 11.5 35H26.5C30.4 35 33 32.4 33 28.5V19";
export const CHECK = "M10.5 19.5L17.5 26.5L37 4";

export function ikonform(x, y, storlek, { box, check, sw = 4.4, opacitet = 1 }) {
  const s = storlek / 40;
  const op = opacitet === 1 ? "" : ` opacity="${opacitet}"`;
  const bock = check ? `<path d="${CHECK}" stroke="${check}"/>` : "";
  return `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000})" fill="none" stroke-width="${sw}" stroke-miterlimit="10"${op}>${box ? `<path d="${BOX}" stroke="${box}"/>` : ""}${bock}</g>`;
}

export function logotyp(uppstallning, variant) {
  const fil = join(root, "logotyp/svg", `mantell-${uppstallning}-${variant}.svg`);
  const markup = readFileSync(fil, "utf8");
  const vb = markup
    .match(/viewBox="([^"]+)"/)[1]
    .split(" ")
    .map(Number);
  const inner = markup.replace(/^<svg[^>]*>(<title>[^<]*<\/title>)?|<\/svg>\s*$/g, "");
  return { fil, markup, vb, inner, ratio: vb[2] / vb[3] };
}

export function placeraLogotyp(uppstallning, variant, x, y, { bredd, hojd }) {
  const l = logotyp(uppstallning, variant);
  const w = bredd ?? hojd * l.ratio;
  const h = hojd ?? bredd / l.ratio;
  return {
    w,
    h,
    svg: `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" viewBox="${l.vb.join(" ")}">${l.inner}</svg>`,
  };
}

export const svgDok = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;

export function mapp(...delar) {
  const p = join(...delar);
  mkdirSync(p, { recursive: true });
  return p;
}

export async function png(svgMarkup, fil, bredd) {
  const img = sharp(Buffer.from(svgMarkup), { density: 72 });
  await (bredd ? img.resize({ width: bredd }) : img).png().toFile(fil);
}

export async function pngBuffer(svgMarkup, bredd) {
  const img = sharp(Buffer.from(svgMarkup), { density: 72 });
  return (bredd ? img.resize({ width: bredd }) : img).png().toBuffer();
}

export function sparaSvgOchPng(dir, namn, svgMarkup, bredd) {
  writeFileSync(join(dir, `${namn}.svg`), svgMarkup);
  return png(svgMarkup, join(dir, `${namn}.png`), bredd);
}

const hex6 = (h) => h.replace("#", "").toUpperCase();

export function temaXml() {
  const fontEl = `<a:latin typeface="${OFFICE_FONT}" panose="020B0503030403020204"/><a:ea typeface=""/><a:cs typeface=""/>`;
  const fyll = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const linje = (w) =>
    `<a:ln w="${w}" cap="flat" cmpd="sng" algn="ctr">${fyll}<a:prstDash val="solid"/><a:miter lim="800000"/></a:ln>`;
  const farg = (namn, hex) => `<a:${namn}><a:srgbClr val="${hex6(hex)}"/></a:${namn}>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Mantell"><a:themeElements><a:clrScheme name="Mantell">${farg("dk1", C.djup)}${farg("lt1", C.vit)}${farg("dk2", C.petrol)}${farg("lt2", C.ljus)}${DIAGRAM.map((h, i) => farg(`accent${i + 1}`, h)).join("")}${farg("hlink", C.petrol)}${farg("folHlink", C.havsbla)}</a:clrScheme><a:fontScheme name="Mantell"><a:majorFont>${fontEl}</a:majorFont><a:minorFont>${fontEl}</a:minorFont></a:fontScheme><a:fmtScheme name="Mantell"><a:fillStyleLst>${fyll.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${linje(6350)}${linje(12700)}${linje(19050)}</a:lnStyleLst><a:effectStyleLst>${"<a:effectStyle><a:effectLst/></a:effectStyle>".repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fyll.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
}

export async function temaThmx(fil) {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/theme/theme/themeManager.xml" ContentType="application/vnd.openxmlformats-officedocument.themeManager+xml"/><Override PartName="/theme/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>',
  );
  zip.file(
    "_rels/.rels",
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="theme/theme/themeManager.xml"/></Relationships>',
  );
  zip.file(
    "theme/theme/themeManager.xml",
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:themeManager xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"/>',
  );
  zip.file(
    "theme/theme/_rels/themeManager.xml.rels",
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme1.xml"/></Relationships>',
  );
  zip.file("theme/theme/theme1.xml", temaXml());
  writeFileSync(fil, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

export async function somMall(buffer, { fran, till, tema }) {
  const zip = await JSZip.loadAsync(buffer);
  const typer = await zip.file("[Content_Types].xml").async("string");
  zip.file("[Content_Types].xml", typer.replace(fran, till));
  if (tema) zip.file(tema, temaXml());
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
