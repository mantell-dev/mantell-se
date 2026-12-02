import { createWriteStream, writeFileSync } from "node:fs";
import { once } from "node:events";
import { join } from "node:path";
import PDFDocument from "pdfkit";
import SVGtoPDF from "svg-to-pdfkit";
import { C, cmykAv, company, FONTFILER, logotyp, mapp, team } from "../lib.mjs";

const mm = (v) => (v * 72) / 25.4;
const UTFALL = 3;

const CMYK = {
  [C.petrol]: cmykAv(C.petrol),
  [C.orange]: cmykAv(C.orange),
  [C.dis]: cmykAv(C.dis),
  [C.text]: [67, 17, 0, 77],
  [C.dampad]: [37, 11, 0, 56],
  [C.vit]: [0, 0, 0, 0],
  [C.svart]: [0, 0, 0, 100],
};

const hexAv = ([r, g, b]) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
const tillCmyk = ([rgb, opacitet]) => [CMYK[hexAv(rgb)] ?? [0, 0, 0, 100], opacitet];

function nyttDokument(fil, bredd, hojd, titel) {
  const doc = new PDFDocument({
    size: [mm(bredd), mm(hojd)],
    margin: 0,
    autoFirstPage: false,
    info: { Title: titel, Author: company.name },
  });
  for (const [namn, fil2] of Object.entries(FONTFILER)) doc.registerFont(namn, fil2);
  const ut = createWriteStream(fil);
  doc.pipe(ut);
  return { doc, klar: () => (doc.end(), once(ut, "finish")) };
}

function logga(doc, uppstallning, variant, x, y, { hojd, bredd }) {
  const l = logotyp(uppstallning, variant);
  const h = hojd ?? bredd / l.ratio;
  const w = bredd ?? hojd * l.ratio;
  SVGtoPDF(doc, l.markup.replace(/ width="[\d.]+" height="[\d.]+"/, ""), mm(x), mm(y), {
    width: mm(w),
    height: mm(h),
    colorCallback: tillCmyk,
  });
  return { w, h };
}

const farg = (hex) => CMYK[hex];

function rad(doc, str, x, y, { font = "regular", size, color = C.text, ...opts }) {
  doc
    .font(font)
    .fontSize(size)
    .fillColor(farg(color))
    .text(str, mm(x), mm(y), { lineBreak: false, ...opts });
}

async function visitkort(fil, person) {
  const W = 85 + 2 * UTFALL;
  const H = 55 + 2 * UTFALL;
  const { doc, klar } = nyttDokument(fil, W, H, `Visitkort ${person.name}`);
  const x = UTFALL + 6;

  doc.addPage();
  logga(doc, "liggande", "mork", x, UTFALL + 6, { hojd: 6 });
  rad(doc, person.name, x, 24, { font: "semibold", size: 9.5, color: C.petrol });
  rad(doc, person.roll, x, 28.4, { size: 7, color: C.dampad });
  [person.telefon, person.epost, company.web, company.address].forEach((t, i) =>
    rad(doc, t, x, 36.5 + i * 3.3, { size: 7 }),
  );

  doc.addPage();
  doc.rect(0, 0, mm(W), mm(H)).fill(farg(C.petrol));
  const l = logotyp("liggande", "ljus");
  const h = 8;
  logga(doc, "liggande", "ljus", (W - h * l.ratio) / 2, (H - h) / 2, { hojd: h });
  await klar();
}

async function brevpapper(fil) {
  const { doc, klar } = nyttDokument(fil, 210, 297, "Mantell brevpapper");
  doc.addPage();
  logga(doc, "liggande", "mork", 25, 18, { hojd: 9 });
  const sidfot = [company.name, company.address, `Org.nr ${company.orgNo}`, company.web].join(
    "   ·   ",
  );
  rad(doc, sidfot, 25, 297 - 16, { size: 8, color: C.dampad });
  await klar();
}

async function kuvert(fil) {
  const { doc, klar } = nyttDokument(fil, 220, 110, "Mantell kuvert E65");
  doc.addPage();
  logga(doc, "liggande", "mork", 12, 12, { hojd: 7 });
  rad(doc, company.name, 12, 23, { size: 7.5, color: C.dampad });
  rad(doc, company.address, 12, 26.6, { size: 7.5, color: C.dampad });
  await klar();
}

const TILL_TRYCKERIET = `Mantell Logistik AB – underlag för tryck

Visitkort
  Format: 85 × 55 mm, tryck på båda sidor.
  Filerna har 3 mm utfall på alla sidor (91 × 61 mm). Ingen skärmärkning.
  Sida 1 är framsidan och sida 2 baksidan.

Brevpapper
  Format: A4 (210 × 297 mm), endast framsida. Inget utfall behövs.

Kuvert
  Format: E65 (220 × 110 mm). Logotyp och returadress uppe till vänster.

Färger
  Filerna är i CMYK. Petrol 55/14/0/67 och Orange 0/50/100/20.
  Värdena är omräknade från skärmfärgerna. Be om ett provtryck första gången,
  eller matcha mot Pantone om färgerna måste bli exakta.

Papper
  Förslag: visitkort på obestruket 350–400 g, brevpapper på obestruket 100 g.

Typsnitt
  Source Sans 3 är inbäddat i filerna.
`;

export async function tryck(bas) {
  const kort = mapp(bas, "08 Trycksaker", "Visitkort");
  for (const p of team) {
    await visitkort(join(kort, `Visitkort ${p.name}.pdf`), {
      name: p.name,
      roll: p.role.sv,
      telefon: p.phone.display,
      epost: p.email,
    });
  }
  await visitkort(join(kort, "Visitkort mall.pdf"), {
    name: "Förnamn Efternamn",
    roll: "Roll eller titel",
    telefon: "07XX-XX XX XX",
    epost: "xx@mantell.se",
  });
  await brevpapper(join(mapp(bas, "08 Trycksaker", "Brevpapper"), "Mantell brevpapper A4.pdf"));
  await kuvert(join(mapp(bas, "08 Trycksaker", "Kuvert"), "Mantell kuvert E65.pdf"));
  writeFileSync(
    join(bas, "08 Trycksaker", "Till tryckeriet.txt"),
    TILL_TRYCKERIET.replace(/\n/g, "\r\n"),
  );
}
