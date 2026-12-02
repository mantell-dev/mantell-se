import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeightRule,
  ImageRun,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableOfContents,
  TableRow,
  TabStopType,
  TextRun,
  VerticalAlign,
  WidthType,
} from "docx";
import { estimatePageNumbersWith } from "docx/layout";
import PptxGenJS from "pptxgenjs";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import {
  C,
  FONTFILER,
  OFFICE_FONT,
  company,
  logotyp,
  mapp,
  root,
  somMall,
  team,
  temaThmx,
} from "../lib.mjs";

const ooxml = (typ) => `application/vnd.openxmlformats-officedocument.${typ}.main+xml`;
const MALLTYP = {
  word: { fran: ooxml("wordprocessingml.document"), till: ooxml("wordprocessingml.template") },
  powerpoint: {
    fran: ooxml("presentationml.presentation"),
    till: ooxml("presentationml.template"),
  },
  excel: { fran: ooxml("spreadsheetml.sheet"), till: ooxml("spreadsheetml.template") },
};

const hex = (farg) => farg.slice(1).toUpperCase();
const argb = (farg) => `FF${hex(farg)}`;
const twip = (mm) => Math.round((mm * 1440) / 25.4);
const pixel = (mm) => Math.round((mm * 96) / 25.4);
const logoPng = (uppstallning, variant) =>
  readFileSync(join(root, "logotyp/png", `mantell-${uppstallning}-${variant}.png`));

const SIDFOT = `${company.name} · ${company.address} · Org.nr ${company.orgNo} · ${company.web}`;

const TEXTBREDD = 160;
const kant = { style: BorderStyle.SINGLE, size: 4, color: hex(C.linje) };
const ingenKant = { style: BorderStyle.NONE, size: 0, color: "auto" };
const rutnat = {
  top: kant,
  bottom: kant,
  left: kant,
  right: kant,
  insideHorizontal: kant,
  insideVertical: kant,
};
const utanRutnat = {
  top: ingenKant,
  bottom: ingenKant,
  left: ingenKant,
  right: ingenKant,
  insideHorizontal: ingenKant,
  insideVertical: ingenKant,
};

const run = (extra = {}) => ({
  font: OFFICE_FONT,
  color: hex(C.text),
  language: { value: "sv-SE" },
  ...extra,
});
const rubrik = (size, before, after) => ({
  run: run({ size, bold: true, color: hex(C.petrol) }),
  paragraph: { spacing: { before, after, line: 240 }, keepNext: true, keepLines: true },
});

const STILAR = {
  default: {
    document: { run: run({ size: 22 }), paragraph: { spacing: { line: 276, after: 120 } } },
    title: {
      run: run({ size: 72, bold: true, color: hex(C.petrol) }),
      paragraph: { spacing: { before: 0, after: 240, line: 240 } },
    },
    heading1: rubrik(32, 360, 120),
    heading2: rubrik(26, 280, 80),
    heading3: rubrik(22, 240, 60),
  },
  paragraphStyles: [
    {
      id: "Normal",
      name: "Normal",
      quickFormat: true,
      run: run({ size: 22 }),
      paragraph: { spacing: { line: 276, after: 120 } },
    },
    {
      id: "Subtitle",
      name: "Subtitle",
      basedOn: "Normal",
      next: "Normal",
      quickFormat: true,
      run: run({ size: 32, color: hex(C.dampad) }),
      paragraph: { spacing: { after: 240, line: 240 } },
    },
    {
      id: "TOCHeading",
      name: "TOC Heading",
      basedOn: "Heading1",
      next: "Normal",
      paragraph: { outlineLevel: 9, spacing: { before: 0, after: 240 } },
    },
    {
      id: "Header",
      name: "header",
      basedOn: "Normal",
      run: run({ size: 16, color: hex(C.dampad) }),
      paragraph: { spacing: { after: 0, line: 240 } },
    },
    {
      id: "Footer",
      name: "footer",
      basedOn: "Normal",
      run: run({ size: 16, color: hex(C.dampad) }),
      paragraph: { spacing: { after: 0, line: 240 } },
    },
    {
      id: "Tabelltext",
      name: "Tabelltext",
      basedOn: "Normal",
      quickFormat: true,
      paragraph: { spacing: { after: 0, line: 240 } },
    },
    {
      id: "Liten",
      name: "Liten text",
      basedOn: "Normal",
      quickFormat: true,
      run: run({ size: 18, color: hex(C.dampad) }),
      paragraph: { spacing: { after: 0, line: 240 } },
    },
  ],
};

const NUMRERING = {
  config: [
    {
      reference: "punkter",
      levels: [0, 1].map((level) => ({
        level,
        format: LevelFormat.BULLET,
        text: level === 0 ? "•" : "–",
        alignment: AlignmentType.LEFT,
        style: {
          run: { font: OFFICE_FONT, color: hex(C.petrol) },
          paragraph: { indent: { left: twip(6 + level * 6), hanging: twip(4) } },
        },
      })),
    },
  ],
};

function wordLogo(hojdMm, variant = "mork") {
  const l = logotyp("liggande", variant);
  const height = pixel(hojdMm);
  return new ImageRun({
    type: "svg",
    data: Buffer.from(l.markup),
    fallback: { type: "png", data: logoPng("liggande", variant) },
    transformation: { width: Math.round(height * l.ratio), height },
    altText: { name: "Mantell", title: "Mantell", description: company.name },
  });
}

const p = (text, opts = {}) => new Paragraph({ ...opts, children: [new TextRun(text)] });
const tom = (after = 0) => new Paragraph({ spacing: { after } });
const punkt = (text) => p(text, { numbering: { reference: "punkter", level: 0 } });

function cell(text, { bredd, rubrik: arRubrik, hoger, fet, liten, span, kanter } = {}) {
  return new TableCell({
    width: bredd ? { size: twip(bredd), type: WidthType.DXA } : undefined,
    columnSpan: span,
    borders: kanter,
    verticalAlign: VerticalAlign.CENTER,
    shading: arRubrik ? { type: ShadingType.CLEAR, color: "auto", fill: hex(C.petrol) } : undefined,
    children: [
      new Paragraph({
        style: liten ? "Liten" : "Tabelltext",
        alignment: hoger ? AlignmentType.RIGHT : AlignmentType.LEFT,
        children: [
          new TextRun({ text, bold: arRubrik || fet, color: arRubrik ? "FFFFFF" : undefined }),
        ],
      }),
    ],
  });
}

function tabell(kolumner, rader, { hoger = [], extra = [] } = {}) {
  return new Table({
    width: { size: twip(TEXTBREDD), type: WidthType.DXA },
    columnWidths: kolumner.map(([, bredd]) => twip(bredd)),
    borders: rutnat,
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    rows: [
      new TableRow({
        tableHeader: true,
        children: kolumner.map(([namn, bredd], i) =>
          cell(namn, { bredd, rubrik: true, hoger: hoger.includes(i) }),
        ),
      }),
      ...rader.map(
        (rad) =>
          new TableRow({
            children: rad.map((text, i) =>
              cell(text, { bredd: kolumner[i][1], hoger: hoger.includes(i) }),
            ),
          }),
      ),
      ...extra,
    ],
  });
}

const sida = (top) => ({
  page: {
    size: { width: 11906, height: 16838 },
    margin: {
      top: twip(top),
      right: twip(25),
      bottom: twip(20),
      left: twip(25),
      header: twip(12),
      footer: twip(10),
    },
  },
});

const brevhuvud = () => new Header({ children: [new Paragraph({ children: [wordLogo(9)] })] });
const brevfot = () => new Footer({ children: [p(SIDFOT, { style: "Footer" })] });

function dokument(titel, sections) {
  const typsnitt = [FONTFILER.regular, FONTFILER.bold].map((fil) => ({
    data: readFileSync(fil),
    name: OFFICE_FONT,
  }));
  return new Document({
    creator: company.name,
    lastModifiedBy: company.name,
    title: titel,
    styles: STILAR,
    numbering: NUMRERING,
    pageNumbers: estimatePageNumbersWith({ fonts: typsnitt, guess: true }),
    sections,
  });
}

async function sparaWord(doc, fil) {
  const buffer = await Packer.toBuffer(doc);
  writeFileSync(fil, await somMall(buffer, { ...MALLTYP.word, tema: "word/theme/theme1.xml" }));
}

function brevinledning() {
  return [
    p("[Datum]", { alignment: AlignmentType.RIGHT, spacing: { after: 480 } }),
    ...["[Mottagarens namn]", "[Företag]", "[Adress]", "[Postnummer och ort]"].map((rad) =>
      p(rad, { spacing: { after: 0 } }),
    ),
    tom(480),
  ];
}

function brevavslut() {
  return [
    p("Med vänliga hälsningar", { spacing: { before: 240, after: 720 } }),
    p("[Namn]", { spacing: { after: 0 } }),
    p("[Titel]", { spacing: { after: 0 } }),
    p(company.name, { spacing: { after: 0 } }),
    p("[E-post] · [Telefon]", { style: "Liten" }),
  ];
}

function brev() {
  return dokument("Mantell brev", [
    {
      properties: sida(35),
      headers: { default: brevhuvud() },
      footers: { default: brevfot() },
      children: [
        ...brevinledning(),
        p("[Ämnesrad]", { heading: "Heading1" }),
        p("Hej [namn],"),
        p(
          "[Brödtext. Skriv kort och tydligt. Börja med det viktigaste och avsluta med vad som händer härnäst.]",
        ),
        ...brevavslut(),
      ],
    },
  ]);
}

function rapport() {
  const rapporthuvud = new Header({
    children: [new Paragraph({ children: [wordLogo(6)] })],
  });
  const rapportfot = new Footer({
    children: [
      new Paragraph({
        style: "Footer",
        tabStops: [{ type: TabStopType.RIGHT, position: twip(TEXTBREDD) }],
        children: [
          new TextRun(`${company.name}\t`),
          new TextRun({ children: ["Sida ", PageNumber.CURRENT, " av ", PageNumber.TOTAL_PAGES] }),
        ],
      }),
    ],
  });
  const uppgift = (etikett, varde) =>
    new Paragraph({
      spacing: { after: 0 },
      children: [new TextRun({ text: `${etikett}  `, color: hex(C.dampad) }), new TextRun(varde)],
    });

  return dokument("Mantell rapport", [
    {
      properties: { ...sida(30), titlePage: true },
      headers: { default: rapporthuvud, first: new Header({ children: [tom()] }) },
      footers: { default: rapportfot, first: new Footer({ children: [tom()] }) },
      children: [
        new Paragraph({ children: [wordLogo(14)] }),
        new Paragraph({
          spacing: { before: twip(70), after: 360 },
          indent: { right: twip(TEXTBREDD - 20) },
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 18, color: hex(C.orange), space: 1 },
          },
          children: [new TextRun({ text: "", size: 2 })],
        }),
        p("[Rapportens titel]", { heading: "Title" }),
        p("[Underrubrik eller kort beskrivning av rapporten]", { style: "Subtitle" }),
        new Paragraph({ spacing: { before: twip(40) } }),
        uppgift("Datum", "[ÅÅÅÅ-MM-DD]"),
        uppgift("Författare", "[Namn]"),
        uppgift("Version", "[1.0]"),

        p("Innehåll", { style: "TOCHeading", pageBreakBefore: true }),
        new TableOfContents("Innehåll", { hyperlink: true, headingStyleRange: "1-3" }),

        p("Inledning", { heading: "Heading1", pageBreakBefore: true }),
        p(
          "[Beskriv bakgrunden och syftet med rapporten. Skriv kort och konkret, och börja med det viktigaste.]",
        ),
        p("Bakgrund", { heading: "Heading2" }),
        p(
          "[Brödtext. Använd formatmallarna Rubrik 1, Rubrik 2 och Rubrik 3 för rubriker, så hämtar innehållsförteckningen dem när du uppdaterar den.]",
        ),
        p("Metod", { heading: "Heading3" }),
        p("[Beskriv hur underlaget har tagits fram.]"),
        p("Viktiga iakttagelser", { heading: "Heading2" }),
        punkt("[Första iakttagelsen]"),
        punkt("[Andra iakttagelsen]"),
        punkt("[Tredje iakttagelsen]"),
        p("Resultat", { heading: "Heading1" }),
        p("[Sammanfatta resultatet. Tabellen visar hur tabeller ska se ut.]"),
        tabell(
          [
            ["Område", 50],
            ["Nuläge", 30],
            ["Mål", 30],
            ["Kommentar", 50],
          ],
          [
            ["[Leveransprecision]", "[92 %]", "[98 %]", "[Kommentar]"],
            ["[Lageromsättning]", "[6,2]", "[8,0]", "[Kommentar]"],
            ["[Ledtid]", "[4 dagar]", "[2 dagar]", "[Kommentar]"],
          ],
          { hoger: [1, 2] },
        ),
        p("Slutsatser", { heading: "Heading1" }),
        p("[Sammanfatta slutsatserna och rekommendera nästa steg.]"),
      ],
    },
  ]);
}

function offert() {
  const detaljer = new Table({
    width: { size: twip(TEXTBREDD), type: WidthType.DXA },
    columnWidths: [twip(40), twip(TEXTBREDD - 40)],
    borders: utanRutnat,
    margins: { top: 30, bottom: 30, left: 0, right: 0 },
    rows: [
      ["Offertnummer", "[Nummer]"],
      ["Datum", "[ÅÅÅÅ-MM-DD]"],
      ["Giltig till", "[ÅÅÅÅ-MM-DD]"],
      ["Kund", "[Kundens företag]"],
      ["Kontaktperson", "[Namn, e-post och telefon]"],
    ].map(
      ([etikett, varde]) =>
        new TableRow({
          children: [
            cell(etikett, { bredd: 40, fet: true }),
            cell(varde, { bredd: TEXTBREDD - 40 }),
          ],
        }),
    ),
  });

  const kolumner = [
    ["Beskrivning", 85],
    ["Antal", 20],
    ["À-pris", 27],
    ["Summa", 28],
  ];
  const summarad = (etikett, varde, fet) =>
    new TableRow({
      children: [
        cell(etikett, { span: 3, hoger: true, fet }),
        cell(varde, { bredd: 28, hoger: true, fet }),
      ],
    });
  const pris = tabell(
    kolumner,
    [1, 2, 3].map(() => ["[Tjänst eller produkt]", "[1]", "[0,00 kr]", "[0,00 kr]"]),
    {
      hoger: [1, 2, 3],
      extra: [
        summarad("Summa exkl. moms", "[0,00 kr]"),
        summarad("Moms 25 %", "[0,00 kr]"),
        summarad("Totalt", "[0,00 kr]", true),
      ],
    },
  );

  const linje = { style: BorderStyle.SINGLE, size: 6, color: hex(C.dampad) };
  const parter = (vanster, hoger, opts) =>
    new TableRow({
      children: [vanster, "", hoger].map((text, i) =>
        cell(text, { bredd: i === 1 ? 10 : 75, ...opts }),
      ),
    });
  const skrivyta = (hojd) =>
    new TableRow({
      height: { value: twip(hojd), rule: HeightRule.ATLEAST },
      children: [75, 10, 75].map((bredd, i) =>
        cell("", { bredd, kanter: i === 1 ? undefined : { bottom: linje } }),
      ),
    });
  const signatur = new Table({
    width: { size: twip(TEXTBREDD), type: WidthType.DXA },
    columnWidths: [twip(75), twip(10), twip(75)],
    borders: utanRutnat,
    margins: { top: 40, bottom: 40, left: 0, right: 0 },
    rows: [
      parter(`För ${company.name}`, "För [Kundens företag]", { fet: true }),
      ...["Underskrift", "Namnförtydligande", "Ort och datum"].flatMap((etikett, i) => [
        skrivyta(i === 0 ? 16 : 10),
        parter(etikett, etikett, { liten: true }),
      ]),
    ],
  });

  return dokument("Mantell offert", [
    {
      properties: sida(35),
      headers: { default: brevhuvud() },
      footers: { default: brevfot() },
      children: [
        ...brevinledning(),
        p("Offert: [Uppdragets namn]", { heading: "Heading1" }),
        detaljer,
        p("Beskrivning", { heading: "Heading2" }),
        p(
          "[Kort beskrivning av uppdraget: vad som ingår, hur det genomförs och vilket resultat kunden kan förvänta sig.]",
        ),
        p("Pris", { heading: "Heading2" }),
        pris,
        p("Alla belopp anges i svenska kronor.", { style: "Liten", spacing: { before: 80 } }),
        p("Villkor", { heading: "Heading2" }),
        punkt("Betalningsvillkor: [30 dagar netto]"),
        punkt("Start och leverans: [Tidplan eller startdatum]"),
        punkt("Offerten gäller till och med [ÅÅÅÅ-MM-DD]."),
        punkt("Priserna anges exklusive moms."),
        punkt("[Övriga villkor]"),
        p("Godkännande", { heading: "Heading2" }),
        p("Offerten godkänns genom att båda parter skriver under."),
        signatur,
      ],
    },
  ]);
}

const pptxBild = (uppstallning, variant) =>
  `image/png;base64,${logoPng(uppstallning, variant).toString("base64")}`;

async function presentation(fil) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.theme = { headFontFace: OFFICE_FONT, bodyFontFace: OFFICE_FONT };
  pptx.author = company.name;
  pptx.company = company.name;
  pptx.title = "Mantell presentation";

  const W = 13.333;
  const H = 7.5;
  const X = 0.9;
  const B = W - 2 * X;
  const ligg = logotyp("liggande", "mork").ratio;
  const text = { fontFace: OFFICE_FONT, margin: 0, align: "left" };

  const logo = (variant, x, y, h) => ({
    image: { x, y, h, w: h * ligg, data: pptxBild("liggande", variant) },
  });
  const ph = (name, type, pos, stil, prompt) => ({
    placeholder: { options: { name, type, ...text, ...pos, ...stil }, text: prompt },
  });
  const titel = (pos, stil = {}) =>
    ph(
      "titel",
      "title",
      { valign: "bottom", ...pos },
      { fontSize: 32, bold: true, color: hex(C.petrol), ...stil },
      "Klicka för att lägga till rubrik",
    );
  const brodtext = (name, pos, stil = {}) =>
    ph(
      name,
      "body",
      { valign: "top", ...pos },
      { fontSize: 18, color: hex(C.text), ...stil },
      "Klicka för att lägga till text",
    );
  const accent = (x = X, y = 1.72) => ({
    rect: { x, y, w: 0.6, h: 0.05, fill: { color: hex(C.orange) }, line: { type: "none" } },
  });
  const sidnummer = {
    x: X,
    y: H - 0.65,
    w: 1,
    h: 0.3,
    fontFace: OFFICE_FONT,
    fontSize: 10,
    color: hex(C.dampad),
    margin: 0,
  };
  const ljusSida = (objekt, { logoX = W - X - 0.28 * ligg } = {}) => ({
    background: { color: "FFFFFF" },
    slideNumber: sidnummer,
    objects: [logo("mork", logoX, H - 0.66, 0.28), ...objekt],
  });

  pptx.defineSlideMaster({
    title: "Titel",
    background: { color: hex(C.petrol) },
    objects: [
      logo("ljus", X, 0.8, 0.45),
      titel({ x: X, y: 2.6, w: 10.5, h: 1.9 }, { fontSize: 44, color: "FFFFFF" }),
      brodtext("undertitel", { x: X, y: 4.75, w: 10.5, h: 1 }, { fontSize: 20, color: hex(C.dis) }),
    ],
  });
  pptx.defineSlideMaster({
    title: "Rubrik och innehåll",
    ...ljusSida([
      titel({ x: X, y: 0.55, w: B, h: 1.05 }),
      accent(),
      brodtext("innehall", { x: X, y: 2.05, w: B, h: 4.5 }),
    ]),
  });
  const kol = (B - 0.6) / 2;
  pptx.defineSlideMaster({
    title: "Två kolumner",
    ...ljusSida([
      titel({ x: X, y: 0.55, w: B, h: 1.05 }),
      accent(),
      brodtext("vanster", { x: X, y: 2.05, w: kol, h: 4.5 }),
      brodtext("hoger", { x: X + kol + 0.6, y: 2.05, w: kol, h: 4.5 }),
    ]),
  });
  pptx.defineSlideMaster({
    title: "Avsnitt",
    background: { color: hex(C.djup) },
    objects: [
      { image: { x: X, y: 0.8, w: 0.6, h: 0.6, data: pptxBild("ikon", "ljus") } },
      titel({ x: X, y: 2.6, w: 10.5, h: 1.9 }, { fontSize: 40, color: "FFFFFF" }),
      brodtext(
        "beskrivning",
        { x: X, y: 4.75, w: 10.5, h: 1 },
        { fontSize: 20, color: hex(C.dis) },
      ),
    ],
  });
  const halva = W / 2;
  pptx.defineSlideMaster({
    title: "Bild och text",
    ...ljusSida(
      [
        titel({ x: X, y: 0.55, w: halva - X - 0.6, h: 1.05 }),
        accent(),
        brodtext("text", { x: X, y: 2.05, w: halva - X - 0.6, h: 4.5 }),
        ph(
          "bild",
          "image",
          { x: halva, y: 0, w: halva, h: H },
          { align: "center", fontSize: 14, color: hex(C.dampad), fill: { color: hex(C.ljus) } },
          "Klicka på ikonen för att infoga ett foto",
        ),
      ],
      { logoX: halva - 0.6 - 0.28 * ligg },
    ),
  });
  pptx.defineSlideMaster({
    title: "Bara rubrik",
    ...ljusSida([titel({ x: X, y: 0.55, w: B, h: 1.05 }), accent()]),
  });
  pptx.defineSlideMaster({
    title: "Avslut",
    background: { color: hex(C.petrol) },
    objects: [
      logo("ljus", X, 0.8, 0.45),
      titel({ x: X, y: 2.4, w: 10.5, h: 1.6 }, { fontSize: 54, color: "FFFFFF" }),
      brodtext(
        "kontakt",
        { x: X, y: 4.3, w: 10.5, h: 2.3 },
        { fontSize: 16, color: hex(C.dis), paraSpaceAfter: 6 },
      ),
    ],
  });

  const exempel = (layout, innehall) => {
    const slide = pptx.addSlide({ masterName: layout });
    for (const [placeholder, varde] of Object.entries(innehall)) {
      slide.addText(varde, { placeholder });
    }
    return slide;
  };
  const rader = (...texter) => texter.map((t) => ({ text: t, options: { breakLine: true } }));
  const kolumn = (rubrik, text) => [
    { text: rubrik, options: { breakLine: true, bold: true, color: hex(C.petrol) } },
    ...rader(text),
  ];

  exempel("Titel", {
    titel: "Presentationens titel",
    undertitel: "Undertitel, datum eller namn. Välj nya bilder under Start > Ny bild.",
  });
  exempel("Rubrik och innehåll", {
    titel: "En rubrik som säger vad bilden visar",
    innehall: rader(
      "Håll det kort: en tanke per bild och högst fem rader.",
      "Brödtexten är Source Sans Pro. Typsnitt och färger finns i temat under Design.",
      "Den orangea linjen under rubriken är bildens enda accent. Lägg inte till fler.",
      "Logotypen och sidnumret ligger i layouten och behöver inte flyttas.",
    ),
  });
  exempel("Två kolumner", {
    titel: "Två kolumner för jämförelser",
    vanster: kolumn("Före", "Använd vänster kolumn för nuläget eller det första alternativet."),
    hoger: kolumn("Efter", "Använd höger kolumn för målbilden eller det andra alternativet."),
  });
  exempel("Avsnitt", {
    titel: "Avsnittsrubrik",
    beskrivning: "Dela in längre presentationer i avsnitt med den här layouten.",
  });
  exempel("Bild och text", {
    titel: "Bild och text",
    text: rader(
      "Klicka på ikonen i den högra ytan för att infoga ett foto.",
      "Fotot beskärs automatiskt så att det fyller hela ytan.",
      "Välj lugna foton med mycket luft.",
    ),
  });
  exempel("Bara rubrik", { titel: "Bara rubrik: fri yta för diagram, tabeller och bilder" });
  exempel("Avslut", {
    titel: "Tack",
    kontakt: rader(
      ...team.map((m) => `${m.name}, ${m.role.sv} · ${m.email} · ${m.phone.display}`),
      company.web,
    ),
  });

  const ankare = { title: "b", body: "t", pic: "ctr" };
  const buffer = await andraZip(await pptx.write({ outputType: "nodebuffer" }), [
    [/^ppt\/.*\.xml$/, (xml) => xml.replaceAll('lang="en-US"', 'lang="sv-SE"')],
    [
      /^ppt\/(slides|slideLayouts)\//,
      (xml) => xml.replace(/<p:ph(?![^>]*\btype=)(\s[^>]*\bidx=[^>]*)>/g, '<p:ph type="pic"$1>'),
    ],
    [
      /^ppt\/slide(Layouts|Masters)\//,
      (xml) =>
        xml
          .replace(/(type="slidenum">[\s\S]*?<a:t>)[^<]*/, "$1‹#›")
          .replace(
            /(type="(title|body|pic)"[\s\S]*?)<a:bodyPr wrap="square" rtlCol="0"><\/a:bodyPr>/g,
            (_, fore, typ) =>
              `${fore}<a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="${ankare[typ]}"/>`,
          )
          .replace('<p:cSld name="DEFAULT">', '<p:cSld name="Tom">')
          .replace('<p:hf sldNum="0" ', "<p:hf ")
          .replace(/<p:titleStyle>[\s\S]*<\/p:bodyStyle>/, textstilar()),
    ],
  ]);
  writeFileSync(
    fil,
    await somMall(buffer, { ...MALLTYP.powerpoint, tema: "ppt/theme/theme1.xml" }),
  );
}

function textstilar() {
  const typsnitt = (t) =>
    `<a:latin typeface="+${t}-lt"/><a:ea typeface="+${t}-ea"/><a:cs typeface="+${t}-cs"/>`;
  const fyll = (farg) => `<a:solidFill><a:srgbClr val="${hex(farg)}"/></a:solidFill>`;
  const steg = 285750;
  const niva = (i) => {
    const marL = i === 1 ? 0 : (i - 1) * steg;
    const punkt =
      i === 1
        ? "<a:buNone/>"
        : `<a:buClr><a:srgbClr val="${hex(C.petrol)}"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="${i === 2 ? "•" : "–"}"/>`;
    return `<a:lvl${i}pPr marL="${marL}" indent="${i === 1 ? 0 : -steg}" algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="110000"/></a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="900"/></a:spcAft>${punkt}<a:defRPr sz="${i <= 2 ? 1800 : 1600}" kern="1200">${fyll(C.text)}${typsnitt("mn")}</a:defRPr></a:lvl${i}pPr>`;
  };
  const rubrik = `<a:lvl1pPr algn="l" defTabSz="914400" rtl="0" eaLnBrk="1" latinLnBrk="0" hangingPunct="1"><a:lnSpc><a:spcPct val="95000"/></a:lnSpc><a:spcBef><a:spcPct val="0"/></a:spcBef><a:buNone/><a:defRPr sz="3200" b="1" kern="1200">${fyll(C.petrol)}${typsnitt("mj")}</a:defRPr></a:lvl1pPr>`;
  const brod = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(niva).join("");
  return `<p:titleStyle>${rubrik}</p:titleStyle><p:bodyStyle>${brod}</p:bodyStyle>`;
}

async function andraZip(buffer, andringar) {
  const zip = await JSZip.loadAsync(buffer);
  for (const [namn, post] of Object.entries(zip.files)) {
    if (post.dir) continue;
    const aktuella = andringar.filter(([monster]) => monster.test(namn));
    if (!aktuella.length) continue;
    let xml = await zip.file(namn).async("string");
    for (const [, andring] of aktuella) xml = andring(xml);
    zip.file(namn, xml);
  }
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}

async function excelMall(fil, bygg) {
  const wb = new ExcelJS.Workbook();
  wb.creator = company.name;
  wb.lastModifiedBy = company.name;
  wb.company = company.name;
  wb.calcProperties.fullCalcOnLoad = true;
  bygg(wb);
  const buffer = await andraZip(await wb.xlsx.writeBuffer(), [
    [/^xl\/styles\.xml$/, (xml) => xml.replaceAll('val="Calibri"', `val="${OFFICE_FONT}"`)],
  ]);
  writeFileSync(fil, await somMall(buffer, { ...MALLTYP.excel, tema: "xl/theme/theme1.xml" }));
}

function kalkyl(wb) {
  const typ = (extra = {}) => ({
    name: OFFICE_FONT,
    size: 11,
    color: { argb: argb(C.text) },
    ...extra,
  });
  const linje = { style: "thin", color: { argb: argb(C.linje) } };
  const ruta = { top: linje, bottom: linje, left: linje, right: linje };
  const fyllning = (farg) => ({ type: "pattern", pattern: "solid", fgColor: { argb: argb(farg) } });
  const belopp = "#,##0.00";
  const sidfot = `&L&"${OFFICE_FONT},Regular"&8&K${hex(C.dampad)}${company.name}&R&"${OFFICE_FONT},Regular"&8&K${hex(C.dampad)}Sida &P av &N`;
  const logo = wb.addImage({ buffer: logoPng("liggande", "mork"), extension: "png" });
  const logoHojd = 30;
  const ligg = logotyp("liggande", "mork").ratio;

  const blad = (namn, kolumner, rubrikrad, sista) => {
    const ws = wb.addWorksheet(namn, {
      views: [{ state: "frozen", ySplit: rubrikrad, showGridLines: false }],
      pageSetup: {
        paperSize: 9,
        orientation: "portrait",
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        margins: { left: 0.6, right: 0.6, top: 0.7, bottom: 0.7, header: 0.3, footer: 0.3 },
        printArea: `A1:${String.fromCharCode(64 + kolumner.length)}${sista}`,
        printTitlesRow: `${rubrikrad}:${rubrikrad}`,
      },
      headerFooter: { oddFooter: sidfot },
    });
    ws.columns = kolumner.map(([, width, numFmt]) => ({ width, style: numFmt ? { numFmt } : {} }));
    ws.getRow(1).height = 12;
    ws.getRow(2).height = 30;
    ws.addImage(logo, {
      tl: { col: 0, row: 1 },
      ext: { width: Math.round(logoHojd * ligg), height: logoHojd },
      editAs: "oneCell",
    });
    ws.getRow(4).height = 30;
    const titel = ws.getCell("A4");
    titel.value = namn;
    titel.font = typ({ size: 22, bold: true, color: { argb: argb(C.petrol) } });
    titel.alignment = { vertical: "middle" };

    const rad = (r, { rubrik, fyll } = {}) => {
      const rr = ws.getRow(r);
      rr.height = rubrik ? 22 : 18;
      kolumner.forEach(([text, , numFmt], i) => {
        const c = rr.getCell(i + 1);
        if (rubrik) c.value = text;
        c.font = rubrik ? typ({ bold: true, color: { argb: "FFFFFFFF" } }) : typ();
        c.border = ruta;
        c.alignment = { vertical: "middle", horizontal: numFmt ? "right" : "left", indent: 1 };
        if (rubrik || fyll) c.fill = fyllning(rubrik ? C.petrol : fyll);
      });
      return rr;
    };
    rad(rubrikrad, { rubrik: true });
    return { ws, rad };
  };

  const { ws: ks, rad: kalkylrad } = blad(
    "Kalkyl",
    [
      ["Post", 14],
      ["Beskrivning", 44],
      ["Antal", 12, belopp],
      ["Enhet", 10],
      ["À-pris (kr)", 15, belopp],
      ["Summa (kr)", 17, belopp],
    ],
    12,
    31,
  );
  ["Kund", "Projekt", "Datum", "Upprättad av", "Version"].forEach((etikett, i) => {
    const r = 6 + i;
    const e = ks.getCell(r, 1);
    e.value = etikett;
    e.font = typ({ color: { argb: argb(C.dampad) } });
    ks.mergeCells(r, 2, r, 4);
    const v = ks.getCell(r, 2);
    v.font = typ();
    v.border = { bottom: linje };
    if (etikett === "Datum") v.numFmt = "yyyy-mm-dd";
    v.alignment = { horizontal: "left" };
  });
  for (let r = 13; r <= 27; r++) {
    kalkylrad(r).getCell(6).value = { formula: `IF(OR(C${r}="",E${r}=""),"",C${r}*E${r})` };
  }
  [
    [29, "Summa exkl. moms", "SUM(F13:F27)"],
    [30, "Moms 25 %", "F29*0.25"],
    [31, "Totalt", "F29+F30"],
  ].forEach(([r, etikett, formula]) => {
    const totalt = r === 31;
    ks.mergeCells(r, 4, r, 5);
    const e = ks.getCell(r, 4);
    e.value = etikett;
    e.font = typ({ bold: totalt });
    e.alignment = { horizontal: "right" };
    const v = ks.getCell(r, 6);
    v.value = { formula };
    v.numFmt = belopp;
    v.font = typ({ bold: totalt });
    if (totalt) {
      const ovan = { style: "medium", color: { argb: argb(C.petrol) } };
      e.border = { top: ovan };
      ks.getCell(r, 5).border = { top: ovan };
      v.border = { top: ovan };
    }
  });

  const { ws: ls, rad: listrad } = blad(
    "Lista",
    [
      ["Nr", 8],
      ["Benämning", 34],
      ["Ansvarig", 20],
      ["Datum", 13, "yyyy-mm-dd"],
      ["Status", 15],
      ["Kommentar", 40],
    ],
    6,
    36,
  );
  ls.autoFilter = "A6:F6";
  for (let r = 7; r <= 36; r++) {
    listrad(r, { fyll: r % 2 === 0 ? C.ljus : undefined }).getCell(5).dataValidation = {
      type: "list",
      allowBlank: true,
      formulae: ['"Ej påbörjad,Pågår,Klar"'],
    };
  }
  ls.getRow(5).height = 20;
  const not = ls.getCell("A5");
  not.value = "Filtrera med pilarna i rubrikraden. Status väljs i en lista.";
  not.font = typ({ size: 9, color: { argb: argb(C.dampad) } });
  not.alignment = { vertical: "top" };

  for (const ws of [ks, ls]) {
    ws.eachRow({ includeEmpty: true }, (rad) =>
      rad.eachCell({ includeEmpty: true }, (c) => {
        if (!c.font?.name) c.font = typ();
      }),
    );
  }
}

export async function office(ut) {
  const tema = mapp(ut, "Office-tema");
  const word = mapp(ut, "Word");
  const powerpoint = mapp(ut, "PowerPoint");
  const excel = mapp(ut, "Excel");

  await temaThmx(join(tema, "Mantell.thmx"));
  await sparaWord(brev(), join(word, "Mantell brev.dotx"));
  await sparaWord(rapport(), join(word, "Mantell rapport.dotx"));
  await sparaWord(offert(), join(word, "Mantell offert.dotx"));
  await presentation(join(powerpoint, "Mantell presentation.potx"));
  await excelMall(join(excel, "Mantell kalkyl.xltx"), kalkyl);
}
