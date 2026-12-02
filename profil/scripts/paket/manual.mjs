import { createWriteStream } from "node:fs";
import { once } from "node:events";
import { join } from "node:path";
import * as fontkit from "fontkit";
import PDFDocument from "pdfkit";
import SVGtoPDF from "svg-to-pdfkit";
import {
  C,
  company,
  DIAGRAM,
  FARGER,
  FONTFILER,
  ikonform,
  logotyp,
  mapp,
  placeraLogotyp,
  pngBuffer,
  root,
  svgDok,
  team,
  text,
} from "../lib.mjs";
import { fotokollageSvg, inlaggSvg, KOLLAGE, monsterYta, teams } from "./bilder.mjs";

const mm = (v) => (v * 72) / 25.4;
const W = 297;
const H = 210;
const M = 18;
const VANSTER = 100;
const HX = 132;
const HB = W - M - HX;
const VERSION = "Version 1.0, december 2026";

const saira = fontkit
  .openSync(join(root, "typsnitt/Saira/Saira-VariableFont_wdth,wght.ttf"))
  .getVariation({ wght: 475, wdth: 100 });
const xHojd = saira.layout("a").glyphs[0].bbox.maxY / saira.unitsPerEm;

function vektor(doc, markup, x, y, w, h) {
  SVGtoPDF(doc, markup.replace(/ width="[\d.]+" height="[\d.]+"/, ""), mm(x), mm(y), {
    width: mm(w),
    height: mm(h),
  });
}

async function bild(doc, svg, x, y, w, { px = 1400, ram = false } = {}) {
  const buf = await pngBuffer(svg, px);
  doc.image(buf, mm(x), mm(y), { width: mm(w) });
  const [vw, vh] = svg
    .match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
    .slice(1)
    .map(Number);
  const h = (w * vh) / vw;
  if (ram) doc.rect(mm(x), mm(y), mm(w), mm(h)).lineWidth(0.5).stroke(C.linje);
  return h;
}

function logoSvg(uppstallning, variant, w, h, bakgrund, hojd) {
  const l = logotyp(uppstallning, variant);
  const lw = hojd * l.ratio;
  return svgDok(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="${bakgrund}"/>` +
      placeraLogotyp(uppstallning, variant, (w - lw) / 2, (h - hojd) / 2, { hojd }).svg,
  );
}

function skapa(fil) {
  const doc = new PDFDocument({
    size: [mm(W), mm(H)],
    margin: 0,
    autoFirstPage: false,
    bufferPages: true,
    info: { Title: "Mantell grafisk manual", Author: company.name },
  });
  for (const [namn, f] of Object.entries(FONTFILER)) doc.registerFont(namn, f);
  const ut = createWriteStream(fil);
  doc.pipe(ut);
  return { doc, klar: () => (doc.end(), once(ut, "finish")) };
}

function skriv(
  doc,
  str,
  x,
  y,
  { w = VANSTER, size = 10.5, font = "regular", color = C.text, gap = 3.2, ...opts } = {},
) {
  doc
    .font(font)
    .fontSize(size)
    .fillColor(color)
    .text(str, mm(x), mm(y), { width: mm(w), lineGap: gap, ...opts });
  return doc.y / (72 / 25.4);
}

const liten = (doc, str, x, y, opts = {}) =>
  skriv(doc, str, x, y, { size: 8.5, color: C.dampad, gap: 1.5, ...opts });

const rubrik3 = (doc, str, x, y, opts = {}) =>
  skriv(doc, str, x, y, { size: 11.5, font: "semibold", color: C.petrol, gap: 1, ...opts });

function punkter(doc, rader, x, y, w = VANSTER) {
  let yy = y;
  for (const r of rader) {
    doc.circle(mm(x + 1), mm(yy + 2.5), 1.4).fill(C.orange);
    yy = skriv(doc, r, x + 5, yy, { w: w - 5 }) + 1.5;
  }
  return yy;
}

const SIDOR = [];
let sidnr = 0;

function sida(doc, titel, ingress) {
  doc.addPage();
  sidnr++;
  SIDOR.push({ titel, nr: sidnr });
  rubrikOchSidfot(doc, titel);
  return ingress
    ? skriv(doc, ingress, M, M + 20, { size: 12.5, color: C.text, gap: 3.5 }) + 4
    : M + 20;
}

function omslag(doc) {
  doc.addPage();
  sidnr++;
  doc.rect(0, 0, mm(W), mm(H)).fill(C.petrol);
  const l = logotyp("liggande", "ljus");
  vektor(doc, l.markup, M + 4, 62, 26 * l.ratio, 26);
  skriv(doc, "Grafisk manual", M + 4, 112, {
    size: 34,
    font: "semibold",
    color: C.vit,
    w: 200,
    gap: 0,
  });
  skriv(doc, VERSION, M + 4, 128, { size: 12, color: C.dis, w: 200 });
  const s = 150;
  SVGtoPDF(
    doc,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">${ikonform(0, 0, 40, { box: "#2f5462", check: "#2f5462", sw: 1.6 })}</svg>`,
    mm(W - s * 0.62),
    mm(H - s * 0.78),
    { width: mm(s), height: mm(s) },
  );
}

function rubrikOchSidfot(doc, titel) {
  skriv(doc, titel, M, M, { size: 26, font: "semibold", color: C.petrol, w: VANSTER + 20, gap: 0 });
  doc.rect(mm(M), mm(M + 13), mm(10), mm(0.9)).fill(C.orange);
  liten(doc, "Mantell grafisk profil", M, H - 12, { lineBreak: false });
  liten(doc, String(sidnr), W - M - 20, H - 12, { w: 20, align: "right", lineBreak: false });
}

function innehall(doc, lista) {
  rubrikOchSidfot(doc, "Innehåll");
  const y0 = M + 20;
  const mitt = Math.ceil(lista.length / 2);
  lista.forEach(([titel, nr], i) => {
    const x = i < mitt ? M : M + 130;
    const y = y0 + 6 + (i % mitt) * 11;
    skriv(doc, String(nr), x, y, {
      w: 10,
      size: 12,
      font: "semibold",
      color: C.orange,
      lineBreak: false,
    });
    skriv(doc, titel, x + 12, y, { w: 100, size: 12, color: C.text, lineBreak: false });
  });
}

async function profilen(doc) {
  let y = sida(
    doc,
    "Profilen i korthet",
    "Mantell hjälper företag att få ordning på lager och logistik. Profilen ska kännas som arbetet: lugn, tydlig och noggrann, med en tydlig markering när något är klart.",
  );
  rubrik3(doc, "Idén", M, y + 4);
  y = skriv(
    doc,
    "Ikonen är en öppen ruta med en bock som går ut genom öppningen. Rutan är både en checkbox och ett kolli. Bocken visar att uppgiften är löst och att flödet går vidare.",
    M,
    y + 11,
  );
  rubrik3(doc, "Så känns profilen", M, y + 6);
  punkter(
    doc,
    [
      "Mycket luft. Låt ytor och text andas hellre än att fylla ut.",
      "Petrol bär profilen. Orange används sparsamt, som en markering.",
      "Ett typsnitt, Source Sans, i alla kanaler.",
      "Raka linjer och mjuka hörn, som i ikonen.",
    ],
    M,
    y + 13,
  );
  vektor(doc, logotyp("ikon", "mork").markup, HX + 30, 40, 105, 105);
}

async function logotyperna(doc) {
  const y = sida(
    doc,
    "Logotypen",
    "Logotypen består av ikonen och ordbilden Mantell. Den finns i fyra uppställningar. Liggande är förstahandsvalet.",
  );
  const rutor = [
    ["liggande", "Liggande", "Webb, dokument, e-post och presentationer.", 14],
    ["staende", "Stående", "Smala ytor som roll-ups, skyltar och profilbilder med text.", 26],
    ["ikon", "Ikon", "Favicon, appikon, profilbild och små ytor där namnet syns ändå.", 26],
    ["ordbild", "Ordbild", "När ikonen redan syns i närheten, eller ytan är mycket bred.", 12],
  ];
  const bw = (W - 2 * M - 3 * 6) / 4;
  rutor.forEach(([namn, titel, txt, hojd], i) => {
    const x = M + i * (bw + 6);
    const yy = y + 6;
    doc.rect(mm(x), mm(yy), mm(bw), mm(58)).fill(C.ljus);
    const l = logotyp(namn, "mork");
    const lw = Math.min(hojd * l.ratio, bw - 12);
    const lh = lw / l.ratio;
    vektor(doc, l.markup, x + (bw - lw) / 2, yy + (58 - lh) / 2, lw, lh);
    rubrik3(doc, titel, x, yy + 64, { w: bw });
    skriv(doc, txt, x, yy + 71, { w: bw, size: 9.5, gap: 2 });
  });
  liten(
    doc,
    "Ordbilden är ritad i Saira och omvandlad till kurvor. Skriv aldrig Mantell i ett typsnitt i stället för att använda filen.",
    M,
    H - 30,
    { w: 200 },
  );
}

async function fargvarianter(doc) {
  const y = sida(
    doc,
    "Färgvarianter",
    "Logotypen är enfärgad i första hand: Mörk på ljusa ytor och Ljus på mörka. Versionerna med orange bock används sparsamt.",
  );
  const v = [
    ["mork", C.vit, "Mörk", "Förstahandsvalet på vit och ljus bakgrund."],
    ["ljus", C.petrol, "Ljus", "Förstahandsvalet på petrol, Djup, foton och andra färgytor."],
    ["svart", C.vit, "Svart", "Svartvitt tryck, stämplar och gravyr."],
    ["farg", C.vit, "Färg", "Med orange bock på ljus bakgrund. Bara när accenten behövs."],
    ["farg-negativ", C.djup, "Färg negativ", "Med orange bock på Djup. Aldrig på petrol."],
  ];
  const bw = (W - 2 * M - 4 * 5) / 5;
  for (const [i, [namn, bg, titel, txt]] of v.entries()) {
    const x = M + i * (bw + 5);
    const yy = y + 6;
    const svg = logoSvg("liggande", namn, 600, 380, bg, 64);
    await bild(doc, svg, x, yy, bw, { px: 900, ram: bg === C.vit });
    rubrik3(doc, titel, x, yy + bw * 0.633 + 5, { w: bw });
    skriv(doc, txt, x, yy + bw * 0.633 + 12, { w: bw, size: 9.5, gap: 2 });
    liten(doc, `Filnamn: mantell-liggande-${namn}`, x, yy + bw * 0.633 + 26, { w: bw });
  }
}

async function frizon(doc) {
  const y = sida(
    doc,
    "Frizon och storlek",
    "Ge logotypen utrymme. Frizonen runt den ska vara minst lika stor som höjden på bokstaven a i ordbilden.",
  );
  const l = logotyp("liggande", "mork");
  const lh = 22;
  const lw = lh * l.ratio;
  const a = (xHojd * 100 * lh) / l.vb[3];
  const x0 = HX + (HB - lw) / 2;
  const y0 = 62;
  doc.rect(mm(x0 - a - 8), mm(y0 - a - 8), mm(lw + 2 * a + 16), mm(lh + 2 * a + 16)).fill(C.ljus);
  doc
    .rect(mm(x0 - a), mm(y0 - a), mm(lw + 2 * a), mm(lh + 2 * a))
    .dash(3, { space: 2 })
    .lineWidth(0.6)
    .stroke(C.havsbla)
    .undash();
  for (const [x, yy] of [
    [x0 - a, y0 + lh / 2 - a / 2],
    [x0 + lw, y0 + lh / 2 - a / 2],
    [x0 + lw / 2 - a / 2, y0 - a],
    [x0 + lw / 2 - a / 2, y0 + lh],
  ]) {
    doc.rect(mm(x), mm(yy), mm(a), mm(a)).fillOpacity(0.25).fill(C.havsbla).fillOpacity(1);
  }
  vektor(doc, l.markup, x0, y0, lw, lh);
  liten(doc, "De blå rutorna är lika höga som gemenen a i ordbilden.", HX, y0 + lh + a + 14, {
    w: HB,
    align: "center",
  });

  rubrik3(doc, "Minsta storlek", M, y + 6);
  const yy = skriv(
    doc,
    "Liggande logotyp minst 20 px hög på skärm och 6 mm i tryck. Ikonen minst 16 px och 5 mm. I favicon och appikoner har ikonen lite kraftigare linjer för att synas i små storlekar.",
    M,
    y + 13,
  );
  const ikon = logotyp("ikon", "mork");
  vektor(doc, l.markup, M, yy + 8, 6 * l.ratio, 6);
  liten(doc, "6 mm", M + 6 * l.ratio + 4, yy + 9.5, { lineBreak: false });
  vektor(doc, ikon.markup, M, yy + 20, 5, 5);
  liten(doc, "5 mm", M + 9, yy + 20.5, { lineBreak: false });
}

async function undvik(doc) {
  const y = sida(doc, "Undvik", "Använd alltid originalfilerna. Ändra inte logotypen.");
  const l = logotyp("liggande", "mork");
  const w = 600;
  const h = 360;
  const lh = 70;
  const lw = lh * l.ratio;
  const lx = (w - lw) / 2;
  const ly = (h - lh) / 2;
  const ram = (bg, inner) =>
    svgDok(w, h, `<rect width="${w}" height="${h}" fill="${bg}"/>${inner}`);
  const fall = [
    [
      "Förvräng inte proportionerna",
      ram(
        C.ljus,
        `<svg x="${lx - 40}" y="${ly + 8}" width="${lw + 80}" height="${lh - 16}" viewBox="${l.vb.join(" ")}" preserveAspectRatio="none">${l.inner}</svg>`,
      ),
    ],
    [
      "Rotera inte",
      ram(
        C.ljus,
        `<g transform="rotate(-12 ${w / 2} ${h / 2})">${placeraLogotyp("liggande", "mork", lx, ly, { hojd: lh }).svg}</g>`,
      ),
    ],
    [
      "Ingen orange bock på petrol",
      ram(C.petrol, placeraLogotyp("liggande", "farg-negativ", lx, ly, { hojd: lh }).svg),
    ],
    [
      "Byt inte färger",
      ram(
        C.ljus,
        placeraLogotyp("liggande", "mork", lx, ly, { hojd: lh })
          .svg.replaceAll(`stroke="${C.petrol}"`, `stroke="${C.havsbla}"`)
          .replaceAll(`fill="${C.petrol}"`, `fill="${C.orange}"`),
      ),
    ],
    [
      "Skriv inte namnet i ett annat typsnitt",
      ram(
        C.ljus,
        placeraLogotyp("ikon", "mork", lx - 10, ly - 4, { hojd: lh + 8 }).svg +
          text("Mantell", lx + lh + 10, ly + lh - 6, 74, C.petrol, { vikt: "bold" }),
      ),
    ],
    [
      "Inga skuggor eller effekter",
      ram(
        C.ljus,
        `<defs><filter id="s" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="6" dy="8" stdDeviation="6" flood-color="#000" flood-opacity="0.45"/></filter></defs><g filter="url(#s)">${placeraLogotyp("liggande", "mork", lx, ly, { hojd: lh }).svg}</g>`,
      ),
    ],
  ];
  const bw = (W - 2 * M - 2 * 8) / 3;
  for (const [i, [txt, svg]] of fall.entries()) {
    const x = M + (i % 3) * (bw + 8);
    const yy = y + 2 + Math.floor(i / 3) * 62;
    const bh = await bild(doc, svg, x, yy, bw, { px: 900 });
    const kx = x + bw - 9;
    doc.circle(mm(kx + 2.5), mm(yy + 6.5), mm(4.2)).fill(C.vit);
    doc
      .lineWidth(1.4)
      .moveTo(mm(kx), mm(yy + 4))
      .lineTo(mm(kx + 5), mm(yy + 9))
      .moveTo(mm(kx + 5), mm(yy + 4))
      .lineTo(mm(kx), mm(yy + 9))
      .stroke(C.text);
    skriv(doc, txt, x, yy + bh + 3, { w: bw, size: 9.5 });
  }
}

async function farger(doc) {
  const y = sida(
    doc,
    "Färger",
    "Petrol, Havsblå, Dis och Ljus kommer från den tidigare profilen. Djup och Orange är nya.",
  );
  const bw = (W - 2 * M - 5 * 5) / 6;
  FARGER.forEach((f, i) => {
    const x = M + i * (bw + 5);
    doc.rect(mm(x), mm(y + 4), mm(bw), mm(46)).fill(f.hex);
    if (["#ebf4f7", "#f2f6f8"].includes(f.hex))
      doc
        .rect(mm(x), mm(y + 4), mm(bw), mm(46))
        .lineWidth(0.5)
        .stroke(C.linje);
    rubrik3(doc, f.namn, x, y + 54, { w: bw });
    const rader = [
      `HEX ${f.hex.toUpperCase()}`,
      `RGB ${f.rgb.join(" ")}`,
      `CMYK ${f.cmyk.join(" ")}`,
    ];
    skriv(doc, rader.join("\n"), x, y + 61, { w: bw, size: 9, gap: 1.5 });
    liten(doc, f.roll, x, y + 78, { w: bw });
  });
  liten(
    doc,
    "CMYK-värdena är omräknade och ungefärliga. Be tryckeriet om ett provtryck, eller en Pantone-matchning om färgen måste bli exakt.",
    M,
    H - 30,
    { w: 220 },
  );
}

async function fargerIBruk(doc) {
  const y = sida(
    doc,
    "Färger i bruk",
    "Ljusa ytor och petrol bär helheten. Orange är en markering, inte en yta.",
  );
  const andelar = [
    [C.ljus, 0.5, "Vitt och Ljus"],
    [C.petrol, 0.28, "Petrol"],
    [C.dis, 0.1, "Dis"],
    [C.havsbla, 0.07, "Havsblå"],
    [C.orange, 0.05, ""],
  ];
  let x = M;
  const bredd = W - 2 * M;
  for (const [f, a, namn] of andelar) {
    doc.rect(mm(x), mm(y + 4), mm(bredd * a), mm(22)).fill(f);
    if (namn) liten(doc, namn, x + 3, y + 29, { w: bredd * a, lineBreak: false });
    x += bredd * a;
  }
  doc
    .rect(mm(M), mm(y + 4), mm(bredd), mm(22))
    .lineWidth(0.5)
    .stroke(C.linje);
  liten(doc, "Orange", x - bredd * 0.05 + 1, y + 29, { lineBreak: false });

  rubrik3(doc, "Kontrast", M, y + 42);
  punkter(
    doc,
    [
      "Petrol mot vitt 9,8:1. Fungerar till all text.",
      "Orange mot vitt 3,8:1. Räcker till grafik och stor text, inte till brödtext.",
      "Text på orange ska vara mörk (#0B1C22).",
      "Havsblå mot vitt 3,6:1. Inte till brödtext på ljus bakgrund.",
      "Orange mot petrol 2,6:1. Undvik.",
    ],
    M,
    y + 50,
    125,
  );

  rubrik3(doc, "Diagramfärger", M + 150, y + 42);
  skriv(
    doc,
    "I den här ordningen. De finns i Office-temat och väljs automatiskt i diagram.",
    M + 150,
    y + 50,
    { w: 110, size: 9.5 },
  );
  DIAGRAM.forEach((f, i) => {
    doc.rect(mm(M + 150 + i * 18), mm(y + 64), mm(15), mm(15)).fill(f);
    liten(doc, f.toUpperCase(), M + 150 + i * 18, y + 81, { w: 18, size: 7.5 });
  });
}

async function typografi(doc) {
  const y = sida(
    doc,
    "Typografi",
    "Source Sans används till rubriker och brödtext i alla kanaler. Det finns i Microsoft 365, Google och på webben, så alla kan använda det.",
  );
  const miljoer = [
    [
      "Word, Excel, PowerPoint, Outlook",
      "Välj Source Sans Pro. Det är ett molntypsnitt i Microsoft 365 och laddas ner första gången.",
    ],
    ["Google Docs, Sheets, Slides", "Teckensnitt, Fler teckensnitt, sök på Source Sans 3."],
    ["Design och tryck", "Installera Source Sans 3 från mappen 04 Typsnitt."],
    ["Saknas typsnittet", "Använd Arial."],
  ];
  let yy = y + 2;
  for (const [rub, txt] of miljoer) {
    rubrik3(doc, rub, M, yy, { size: 10.5 });
    yy = skriv(doc, txt, M, yy + 6, { size: 9.5, gap: 2 }) + 4;
  }
  liten(
    doc,
    "Source Sans Pro är den äldre versionen av Source Sans 3 och ser likadan ut. Saira används bara i logotypen.",
    M,
    yy + 2,
  );

  const x = HX + 8;
  let ty = 40;
  const prov = [
    ["Rubrik 1", "semibold", 30, C.petrol, "Effektivare lager"],
    ["Rubrik 2", "semibold", 20, C.petrol, "Flaskhalsar och kostnader"],
    ["Rubrik 3", "semibold", 14, C.text, "En nulägesbild av lagret"],
    [
      "Brödtext",
      "regular",
      11,
      C.text,
      "Vi går igenom flöden, layout, bemanning och nyckeltal på plats, och visar var tid och pengar försvinner.",
    ],
    ["Bildtext", "regular", 8.5, C.dampad, "Bildtext och fotnoter i dämpad färg."],
  ];
  for (const [etikett, font, size, color, txt] of prov) {
    liten(doc, `${etikett}, ${font === "semibold" ? "SemiBold" : "Regular"} ${size} pt`, x, ty, {
      w: HB - 8,
    });
    ty = skriv(doc, txt, x, ty + 5, { w: HB - 16, size, font, color, gap: size * 0.25 }) + 5;
  }
  liten(
    doc,
    "I Office: rubriker i fetstil, eftersom Source Sans Pro där finns som Regular och Bold.",
    x,
    ty + 2,
    { w: HB - 16 },
  );
}

async function element(doc) {
  const y = sida(
    doc,
    "Grafiska element",
    "Rutan, bocken och körfältslinjen kan användas fritt som grafik. Håll dem i profilens färger och låt dem gärna gå ut över kanten.",
  );
  const delar = [
    [
      "Rutan",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${C.ljus}"/>${ikonform(6, 5, 28, { box: C.petrol, sw: 4.4 })}</svg>`,
    ],
    [
      "Bocken",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${C.ljus}"/>${ikonform(4, 6, 30, { check: C.petrol, sw: 4.4 })}</svg>`,
    ],
    [
      "Körfältslinjen",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${C.ljus}"/><path d="M0 20H40" stroke="${C.havsbla}" stroke-width="1.6" stroke-dasharray="5 3.5"/></svg>`,
    ],
  ];
  const s = 30;
  delar.forEach(([namn, svg], i) => {
    const x = M + i * (s + 6);
    vektor(doc, svg, x, y + 4, s, s);
    liten(doc, namn, x, y + s + 6, { w: s });
  });
  rubrik3(doc, "Mönster", M, y + s + 20);
  const mw = 38;
  for (const [i, namn] of ["ljus", "dis", "petrol", "djup"].entries()) {
    await bild(
      doc,
      svgDok(400, 400, monsterYta(400, 400, namn)),
      M + i * (mw * 0.75 + 4),
      y + s + 28,
      mw * 0.75,
      { px: 400 },
    );
  }
  await bild(
    doc,
    svgDok(1920, 1080, KOLLAGE["supergrafik-ljus"](1920, 1080)),
    HX + 10,
    40,
    HB - 10,
    { px: 1600 },
  );
  liten(
    doc,
    "Rutan som supergrafik. Låt den beskäras av kanten.",
    HX + 10,
    40 + ((HB - 10) * 9) / 16 + 3,
    { w: HB - 10 },
  );
}

async function kollage(doc) {
  const y = sida(
    doc,
    "Kollage",
    "Färdiga bilder att använda som bakgrund, omslag eller utfyllnad. De finns i 16:9, 1:1 och 4:5 i 06 Bildmaterial.",
  );
  const namn = [
    "rutnat-ljus",
    "rutnat-djup",
    "flode-djup",
    "supergrafik-petrol",
    "korfalt-petrol",
    "flode-ljus",
  ];
  const bw = (W - 2 * M - 2 * 6) / 3;
  for (const [i, n] of namn.entries()) {
    const x = M + (i % 3) * (bw + 6);
    const yy = y + Math.floor(i / 3) * (bw * 0.5625 + 10);
    await bild(doc, svgDok(1920, 1080, KOLLAGE[n](1920, 1080)), x, yy, bw, { px: 1100 });
    liten(doc, n, x, yy + bw * 0.5625 + 2, { w: bw });
  }
}

async function bildsprak(doc) {
  const y = sida(
    doc,
    "Bildspråk",
    "Foton ska visa riktiga miljöer och människor i arbete. Hellre ett ärligt foto från ett lager än en stockbild.",
  );
  punkter(
    doc,
    [
      "Riktiga lager, terminaler och kontor. Gärna kundernas, med tillstånd.",
      "Människor som arbetar, inte poserar. Naturligt ljus.",
      "Lugna bilder med en tydlig huvudsak och plats för text.",
      "Kalla, neutrala toner som passar petrol. Undvik starka filter.",
      "Undvik klichéer som handslag, glober och lastbilar i solnedgång.",
      "Rutan kan rama in en detalj i bilden. Logotypen ligger då i Ljus.",
    ],
    M,
    y + 2,
  );
  liten(
    doc,
    "Mallar med bildytor finns i 06 Bildmaterial/Kollage/Med foton. Lägg in foton i PowerPoint och spara som bild.",
    M,
    H - 32,
    { w: VANSTER },
  );
  const bw = HB - 6;
  const h1 = await bild(doc, fotokollageSvg("rutan-som-ram"), HX + 6, 40, bw * 0.62, { px: 1200 });
  await bild(doc, fotokollageSvg("foto-och-panel"), HX + 6, 40 + h1 + 5, bw * 0.62, { px: 1200 });
  await bild(doc, inlaggSvg("bild"), HX + 6 + bw * 0.62 + 5, 40, bw * 0.38 - 5, { px: 800 });
}

function visitkortSvg(p) {
  const s = 10;
  const w = 85 * s;
  const h = 55 * s;
  const x = 6 * s;
  const rader = [p.phone.display, p.email, company.web, company.address];
  return svgDok(
    w,
    h,
    `<rect width="${w}" height="${h}" fill="${C.vit}"/>` +
      placeraLogotyp("liggande", "mork", x, 6 * s, { hojd: 6 * s }).svg +
      text(p.name, x, 27.5 * s, 9.5 * 0.3528 * s, C.petrol, { vikt: "semibold" }) +
      text(p.role.sv, x, 31.4 * s, 7 * 0.3528 * s, C.dampad) +
      rader.map((r, i) => text(r, x, (39 + i * 3.3) * s, 7 * 0.3528 * s, C.text)).join(""),
  );
}

async function tillampningar(doc) {
  const y = sida(doc, "Tillämpningar", "Så här ser profilen ut i vardagen.");
  const kw = 60;
  const p = team[0];
  await bild(doc, visitkortSvg(p), M, y + 4, kw, { px: 900, ram: true });
  const baksida = svgDok(
    850,
    550,
    `<rect width="850" height="550" fill="${C.petrol}"/>${placeraLogotyp("liggande", "ljus", (850 - 80 * logotyp("liggande", "ljus").ratio) / 2, 235, { hojd: 80 }).svg}`,
  );
  await bild(doc, baksida, M + kw + 5, y + 4, kw, { px: 900 });
  liten(doc, "Visitkort, 85 × 55 mm", M, y + 4 + kw * 0.647 + 3, { w: 140 });

  const ty = y + 4 + kw * 0.647 + 12;
  const tw = 2 * kw + 5;
  await bild(doc, svgDok(1920, 1080, teams(1920, 1080, "petrol")), M, ty, tw, { px: 1400 });
  liten(doc, "Teams-bakgrund", M, ty + tw * 0.5625 + 3, { w: tw });

  const ix = M + tw + 10;
  const iw = W - M - ix;
  const s1 = (iw - 5) / 2;
  await bild(doc, inlaggSvg("nyhet"), ix, y + 4, s1, { px: 800 });
  await bild(doc, inlaggSvg("siffra"), ix + s1 + 5, y + 4, s1, { px: 800 });
  liten(doc, "LinkedIn-inlägg", ix, y + 4 + s1 + 3, { w: iw });
}

const MAPPAR = [
  ["00 Läs först", "Översikt och snabbguide"],
  ["01 Grafisk manual", "Logotyp, färger, typsnitt, bildspråk och exempel"],
  ["02 Logotyp", "Alla uppställningar och färger som SVG, PNG och PDF"],
  ["03 Färger", "Färgfiler för Adobe, webb och Office-temat"],
  ["04 Typsnitt", "Source Sans 3 och Saira med installationsguide"],
  ["05 Mallar", "Word, PowerPoint, Excel, Office-tema, e-postsignatur och Teams"],
  ["06 Bildmaterial", "Kollage, mönster, grafiska element och skrivbordsbakgrunder"],
  ["07 Digitalt", "Webbikoner och material för LinkedIn"],
  ["08 Trycksaker", "Visitkort, brevpapper och kuvert, klara för tryck"],
];

function mapptabell(doc, x, y, w, { size = 11, steg = 11.5 } = {}) {
  MAPPAR.forEach(([mappnamn, txt], i) => {
    const yy = y + i * steg;
    doc.rect(mm(x), mm(yy - 2.5), mm(w), mm(0.3)).fill(C.linje);
    skriv(doc, mappnamn, x, yy, {
      w: 45,
      size,
      font: "semibold",
      color: C.petrol,
      lineBreak: false,
    });
    skriv(doc, txt, x + 45, yy, { w: w - 45, size, lineBreak: false });
  });
}

async function filer(doc) {
  const y = sida(
    doc,
    "Mallar och filer",
    "Allt finns i mappen Mantell Grafisk profil på SharePoint.",
  );
  mapptabell(doc, M, y + 4, W - 2 * M);
}

export async function lasForst(bas) {
  const { doc, klar } = skapa(join(bas, "00 Läs först.pdf"));
  doc.info.Title = "Mantell grafisk profil, läs först";
  SIDOR.length = 0;
  sidnr = 0;

  let y = sida(
    doc,
    "Läs först",
    "Här finns allt som behövs för att Mantell ska se likadant ut överallt: logotyper, färger, typsnitt, mallar och bildmaterial. Börja med den grafiska manualen i 01.",
  );
  rubrik3(doc, "Jag vill …", M, y + 2);
  const guide = [
    ["skriva ett brev, en rapport eller en offert", "05 Mallar/Word"],
    ["göra en presentation", "05 Mallar/PowerPoint"],
    ["göra en kalkyl", "05 Mallar/Excel"],
    ["ha logotypen i ett dokument", "02 Logotyp/Liggande/PNG"],
    ["skicka logotypen till ett tryckeri", "02 Logotyp/…/PDF"],
    ["byta e-postsignatur", "05 Mallar/E-post och Teams"],
    ["ha en Mantell-bakgrund i Teams", "05 Mallar/E-post och Teams"],
    ["göra ett LinkedIn-inlägg", "07 Digitalt/Sociala medier"],
    ["beställa visitkort", "08 Trycksaker"],
  ];
  guide.forEach(([vill, var_], i) => {
    const yy = y + 10 + i * 9;
    skriv(doc, vill, M, yy, { w: 66, size: 10, lineBreak: false });
    skriv(doc, var_, M + 68, yy, {
      w: 50,
      size: 10,
      font: "semibold",
      color: C.petrol,
      lineBreak: false,
    });
  });
  rubrik3(doc, "Mapparna", HX + 10, y + 2);
  mapptabell(doc, HX + 10, y + 12, W - M - HX - 10, { size: 9, steg: 9 });

  y = sida(doc, "Kom igång");
  const block = [
    [
      "Typsnitt",
      "I Word, PowerPoint, Excel och Outlook behöver du inte installera något. Välj Source Sans Pro, så laddas det ner automatiskt. För design och tryck: installera Source Sans 3 från 04 Typsnitt. På Windows markerar du filerna, högerklickar och väljer Installera för alla användare. På Mac dubbelklickar du och väljer Installera.",
    ],
    [
      "Mallar",
      "Dubbelklicka på en mall (.dotx, .potx, .xltx) så öppnas ett nytt dokument som bygger på den. Mallfilen ändras inte. Spara ditt dokument som vanligt.",
    ],
    [
      "Mallar direkt i Office",
      "En SharePoint-administratör kan göra mappen 05 Mallar till ett tillgångsbibliotek för Office-mallar. Då syns mallarna under Nytt i Word, PowerPoint och Excel för alla i företaget.",
    ],
    [
      "Office-temat",
      "Mantell.thmx innehåller färger och typsnitt. Välj det under Design, Teman, Bläddra efter teman i PowerPoint eller Word, så får diagram och tabeller rätt färger.",
    ],
    [
      "Teams",
      "I ett möte: Fler, Videoeffekter och bakgrunder, Lägg till ny. Välj en bild från Teams-bakgrunder.",
    ],
    [
      "Uppdateringar",
      "Filerna byggs från mappen profil i Mantells kodförråd. Ändra dem inte här. När profilen uppdateras ersätts hela mappen med en ny version.",
    ],
  ];
  const kolumn = (W - 2 * M - 12) / 2;
  let yv = y + 2;
  let yh = y + 2;
  block.forEach(([rub, txt], i) => {
    const x = i < 3 ? M : M + kolumn + 12;
    const yy = i < 3 ? yv : yh;
    rubrik3(doc, rub, x, yy, { w: kolumn });
    const slut = skriv(doc, txt, x, yy + 7, { w: kolumn, size: 10, gap: 2.5 }) + 7;
    if (i < 3) yv = slut;
    else yh = slut;
  });
  await klar();
}

function baksida(doc) {
  doc.addPage();
  sidnr++;
  doc.rect(0, 0, mm(W), mm(H)).fill(C.petrol);
  const l = logotyp("liggande", "ljus");
  vektor(doc, l.markup, (W - 16 * l.ratio) / 2, 86, 16 * l.ratio, 16);
  skriv(doc, `${company.name}\n${company.address}\n${company.web}`, 0, 116, {
    w: W,
    align: "center",
    size: 10,
    color: C.dis,
    gap: 2,
  });
}

const KAPITEL = [
  profilen,
  logotyperna,
  fargvarianter,
  frizon,
  undvik,
  farger,
  fargerIBruk,
  typografi,
  element,
  kollage,
  bildsprak,
  tillampningar,
  filer,
];

export async function manual(bas) {
  const dir = mapp(bas, "01 Grafisk manual");
  const { doc, klar } = skapa(join(dir, "Mantell grafisk manual.pdf"));
  SIDOR.length = 0;
  sidnr = 0;
  omslag(doc);
  doc.addPage();
  sidnr++;
  for (const k of KAPITEL) await k(doc);
  baksida(doc);
  const lista = SIDOR.map((s) => [s.titel, s.nr]);
  doc.switchToPage(1);
  sidnr = 1;
  innehall(doc, lista);
  await klar();
}
