import { writeFileSync } from "node:fs";
import { join } from "node:path";
import pptxgen from "pptxgenjs";
import {
  BOX,
  C,
  CHECK,
  company,
  ikonform,
  mapp,
  OFFICE_FONT,
  placeraLogotyp,
  png,
  pngBuffer,
  sparaSvgOchPng,
  stycke,
  svgDok,
  text,
} from "../lib.mjs";

const SLOGAN = "Er logistikutveckling är vårt fokus.";

const T = {
  petrolLinje: "#325e6d",
  petrolYta: "#2f5462",
  djupLinje: "#1c3841",
  ljusLinje: "#dfe8ec",
  fotoYta: "#d3dee2",
  fotoTecken: "#b3c5cc",
};

const bg = (w, h, fill) => `<rect width="${w}" height="${h}" fill="${fill}"/>`;

function rutnat(w, h, { bakgrund, linje, markerad, position = [0.64, 0.4] }) {
  const cell = h / 5.4;
  const storlek = cell * 0.56;
  const kolumner = Math.ceil(w / cell) + 1;
  const radantal = Math.ceil(h / cell) + 1;
  const x0 = (w - kolumner * cell) / 2;
  const y0 = (h - radantal * cell) / 2;
  const mk = Math.round(position[0] * kolumner - 0.5);
  const mr = Math.round(position[1] * radantal - 0.5);
  let ut = bg(w, h, bakgrund);
  for (let r = 0; r < radantal; r++) {
    for (let k = 0; k < kolumner; k++) {
      const x = x0 + k * cell + (cell - storlek) / 2;
      const y = y0 + r * cell + (cell - storlek) / 2;
      ut +=
        k === mk && r === mr
          ? ikonform(x, y, storlek, { ...markerad, sw: 4.4 })
          : ikonform(x, y, storlek, { box: linje, sw: 3.2 });
    }
  }
  return ut;
}

function supergrafik(w, h, { bakgrund, box, check }) {
  const s = h * 1.25;
  const x = w * 0.55 - (5 * s) / 40;
  const y = h * 0.22 - (7 * s) / 40;
  return bg(w, h, bakgrund) + ikonform(x, y, s, { box, check, sw: 1.4 });
}

function flode(w, h, { bakgrund, linje, ruta, sista }) {
  const storlek = Math.min(h * 0.22, w * 0.15);
  const golv = h * 0.64;
  const antal = 4;
  const steg = (w * 0.64) / (antal - 1);
  let ut = bg(w, h, bakgrund);
  const sw = Math.max(3, storlek * 0.03);
  ut += `<path d="M0 ${golv + storlek * 0.12}H${w}" stroke="${linje}" stroke-width="${sw}" stroke-dasharray="${sw * 8} ${sw * 6}" fill="none"/>`;
  for (let i = 0; i < antal; i++) {
    const cx = w * 0.18 + i * steg;
    const x = cx - (19 * storlek) / 40;
    const y = golv - (35 * storlek) / 40;
    ut +=
      i === antal - 1
        ? ikonform(x, y, storlek, { ...sista, sw: 4.4 })
        : ikonform(x, y, storlek, { box: ruta, sw: 4.4, opacitet: 0.45 + i * 0.15 });
  }
  return ut;
}

function korfalt(w, h, { bakgrund, linje, ruta }) {
  let ut = bg(w, h, bakgrund);
  const sw = h * 0.006;
  for (let i = 1; i <= 5; i++) {
    const y = (h * i) / 6;
    ut += `<path d="M${-(i * sw * 7) % (sw * 16)} ${y}H${w}" stroke="${linje}" stroke-width="${sw}" stroke-dasharray="${sw * 10} ${sw * 6}" fill="none"/>`;
  }
  const s = h * 0.56;
  const x = w * 0.3 - (19 * s) / 40;
  const y = h / 2 - (21 * s) / 40;
  ut += `<rect x="${x + (3 * s) / 40}" y="${y + (5 * s) / 40}" width="${(32 * s) / 40}" height="${(32 * s) / 40}" rx="${(8 * s) / 40}" fill="${bakgrund}"/>`;
  return ut + ikonform(x, y, s, { box: ruta, check: ruta, sw: 3 });
}

function fotoyta(x, y, w, h, { mork = false, cx = x + w / 2, cy = y + h / 2 } = {}) {
  const [yta, tecken, etikett] = mork
    ? ["#3a5661", "#4f6d78", "#9fb8c1"]
    : [T.fotoYta, T.fotoTecken, C.dampad];
  const s = Math.min(w, h) * 0.16;
  cy -= s * 0.2;
  const berg = `M${cx - s} ${cy + s * 0.55}L${cx - s * 0.35} ${cy - s * 0.2}L${cx + s * 0.05} ${cy + s * 0.25}L${cx + s * 0.4} ${cy - s * 0.05}L${cx + s} ${cy + s * 0.55}Z`;
  return (
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${yta}"/>` +
    `<path d="${berg}" fill="${tecken}"/><circle cx="${cx + s * 0.45}" cy="${cy - s * 0.45}" r="${s * 0.16}" fill="${tecken}"/>` +
    text("Foto", cx, cy + s * 1.2, s * 0.32, etikett, { ankare: "middle", vikt: "semibold" })
  );
}

const KOLLAGE = {
  "rutnat-ljus": (w, h) =>
    rutnat(w, h, {
      bakgrund: C.ljus,
      linje: T.ljusLinje,
      markerad: { box: C.petrol, check: C.petrol },
    }),
  "rutnat-djup": (w, h) =>
    rutnat(w, h, {
      bakgrund: C.djup,
      linje: T.djupLinje,
      markerad: { box: C.dis, check: C.dis },
    }),
  "supergrafik-ljus": (w, h) =>
    supergrafik(w, h, { bakgrund: C.ljus, box: C.petrol, check: C.petrol }),
  "supergrafik-petrol": (w, h) =>
    supergrafik(w, h, { bakgrund: C.petrol, box: T.petrolLinje, check: C.dis }),
  "flode-djup": (w, h) =>
    flode(w, h, {
      bakgrund: C.djup,
      linje: C.havsbla,
      ruta: C.havsbla,
      sista: { box: C.dis, check: C.dis },
    }),
  "flode-ljus": (w, h) =>
    flode(w, h, {
      bakgrund: C.ljus,
      linje: C.havsbla,
      ruta: C.havsbla,
      sista: { box: C.petrol, check: C.petrol },
    }),
  "korfalt-petrol": (w, h) =>
    korfalt(w, h, { bakgrund: C.petrol, linje: T.petrolLinje, ruta: C.dis }),
};

const FORMAT = { "16x9": [1920, 1080], "1x1": [1080, 1080], "4x5": [1080, 1350] };

function monsterRuta(bakgrund, linje) {
  const n = 200;
  const s = 56;
  return {
    n,
    inner:
      bg(n, n, bakgrund) +
      ikonform(22, 22, s, { box: linje, sw: 3.2 }) +
      ikonform(122, 122, s, { box: linje, sw: 3.2 }),
  };
}

const MONSTER = {
  ljus: monsterRuta(C.ljus, T.ljusLinje),
  dis: monsterRuta(C.dis, "#d6e6ec"),
  petrol: monsterRuta(C.petrol, T.petrolLinje),
  djup: monsterRuta(C.djup, T.djupLinje),
};

const monsterYta = (w, h, namn) =>
  `<defs><pattern id="m" width="${MONSTER[namn].n}" height="${MONSTER[namn].n}" patternUnits="userSpaceOnUse">${MONSTER[namn].inner}</pattern></defs><rect width="${w}" height="${h}" fill="url(#m)"/>`;

function teams(w, h, variant) {
  const logo = (v) => placeraLogotyp("liggande", v, 88, 76, { hojd: 52 }).svg;
  if (variant === "ljus")
    return (
      supergrafik(w, h, { bakgrund: C.ljus, box: T.ljusLinje, check: T.ljusLinje }) + logo("mork")
    );
  if (variant === "petrol")
    return (
      supergrafik(w, h, { bakgrund: C.petrol, box: T.petrolYta, check: T.petrolYta }) + logo("ljus")
    );
  if (variant === "djup")
    return (
      rutnat(w, h, {
        bakgrund: C.djup,
        linje: T.djupLinje,
        markerad: { box: T.djupLinje },
        position: [0.9, 0.85],
      }) + logo("ljus")
    );
  return monsterYta(w, h, "dis") + logo("mork");
}

function grafiskaElement(dir) {
  const ruta = (inner, w = 40, h = 40) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 10}" height="${h * 10}">${inner}</svg>\n`;
  const delar = {
    ruta: `<path d="${BOX}" fill="none" stroke="${C.petrol}" stroke-width="4.4"/>`,
    bock: `<path d="${CHECK}" fill="none" stroke="${C.petrol}" stroke-width="4.4" stroke-miterlimit="10"/>`,
  };
  return Promise.all([
    sparaSvgOchPng(dir, "ruta", ruta(`<g transform="translate(0 -1)">${delar.ruta}</g>`), 800),
    sparaSvgOchPng(dir, "bock", ruta(delar.bock), 800),
    sparaSvgOchPng(
      dir,
      "korfaltslinje",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 12" width="1600" height="48"><path d="M0 6H400" stroke="${C.havsbla}" stroke-width="6" stroke-dasharray="48 36" fill="none"/></svg>\n`,
      1600,
    ),
  ]);
}

const FOTOKOLLAGE = {
  "foto-och-panel": {
    bakgrund: (w, h) =>
      bg(w, h, C.petrol) + placeraLogotyp("liggande", "ljus", 1248, 96, { hojd: 44 }).svg,
    foton: [[0, 0, 1152, 1080]],
    text: [
      {
        x: 1248,
        y: 520,
        w: 576,
        size: 64,
        fill: C.dis,
        vikt: "semibold",
        t: "Rubrik som får gå över två rader",
      },
    ],
  },
  "rutan-som-ram": {
    bakgrund: (w, h) => bg(w, h, C.djup),
    foton: [[0, 0, 1920, 1080, { mork: true, cx: 640 }]],
    over: (w, h) => {
      const s = h * 0.5;
      return (
        ikonform(w * 0.66 - (19 * s) / 40, h * 0.46 - (21 * s) / 40, s, { box: C.vit, sw: 2.2 }) +
        placeraLogotyp("liggande", "ljus", 96, h - 96 - 44, { hojd: 44 }).svg
      );
    },
  },
  "tre-foton": {
    bakgrund: (w, h) =>
      bg(w, h, C.vit) +
      `<rect x="1192" y="552" width="728" height="528" fill="${C.petrol}"/>` +
      ikonform(1556 - 19 * 6, 816 - 21 * 6, 240, { box: C.dis, check: C.dis, sw: 3.2 }),
    foton: [
      [0, 0, 1168, 1080],
      [1192, 0, 728, 528],
    ],
  },
};

const textlager = (k) =>
  (k.text ?? [])
    .map((t) => stycke(t.t, t.x, t.y, t.size, t.fill, { vikt: t.vikt, max: t.w, radavstand: 1.15 }))
    .join("");

export function fotokollageSvg(namn) {
  const [w, h] = FORMAT["16x9"];
  const k = FOTOKOLLAGE[namn];
  return svgDok(
    w,
    h,
    k.bakgrund(w, h) +
      k.foton.map(([x, y, fw, fh, opts]) => fotoyta(x, y, fw, fh, opts)).join("") +
      (k.over?.(w, h) ?? "") +
      textlager(k),
  );
}

export function inlaggSvg(namn) {
  const [w, h] = FORMAT["1x1"];
  const k = INLAGG[namn];
  return svgDok(
    w,
    h,
    k.bakgrund(w, h) +
      (k.foton ?? []).map(([x, y, fw, fh]) => fotoyta(x, y, fw, fh)).join("") +
      textlager(k),
  );
}

async function fotokollage(dir) {
  const [w, h] = FORMAT["16x9"];
  for (const namn of Object.keys(FOTOKOLLAGE)) {
    await png(fotokollageSvg(namn), join(dir, `${namn}-exempel.png`));
  }

  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_WIDE";
  pptx.theme = { headFontFace: OFFICE_FONT, bodyFontFace: OFFICE_FONT };
  pptx.title = "Mantell fotokollage";
  pptx.company = company.name;
  const tum = (px) => px / 144;
  for (const [namn, k] of Object.entries(FOTOKOLLAGE)) {
    const objekt = [
      {
        image: {
          x: 0,
          y: 0,
          w: 13.333,
          h: 7.5,
          data: `image/png;base64,${(await pngBuffer(svgDok(w, h, k.bakgrund(w, h)))).toString("base64")}`,
        },
      },
      ...k.foton.map(([x, y, fw, fh], i) => ({
        placeholder: {
          options: {
            name: `foto${i + 1}`,
            type: "pic",
            x: tum(x),
            y: tum(y),
            w: tum(fw),
            h: tum(fh),
          },
          text: "Klicka på ikonen för att lägga in ett foto",
        },
      })),
      ...(k.text ?? []).map((t, i) => ({
        placeholder: {
          options: {
            name: `text${i + 1}`,
            type: "title",
            x: tum(t.x),
            y: tum(t.y - t.size),
            w: tum(t.w),
            h: tum(t.size * 3),
            fontFace: OFFICE_FONT,
            fontSize: Math.round(t.size * 0.5),
            bold: true,
            color: t.fill.slice(1),
            valign: "top",
          },
          text: t.t,
        },
      })),
    ];
    pptx.defineSlideMaster({ title: namn, objects: objekt });
    const slide = pptx.addSlide({ masterName: namn });
    for (const [i] of k.foton.entries()) slide.addText("", { placeholder: `foto${i + 1}` });
    for (const [i, t] of (k.text ?? []).entries())
      slide.addText(t.t, { placeholder: `text${i + 1}` });
    if (k.over) {
      const over = await pngBuffer(svgDok(w, h, k.over(w, h)));
      slide.addImage({
        x: 0,
        y: 0,
        w: 13.333,
        h: 7.5,
        data: `image/png;base64,${over.toString("base64")}`,
      });
    }
  }
  writeFileSync(
    join(dir, "Mantell fotokollage.pptx"),
    await pptx.write({ outputType: "nodebuffer" }),
  );
}

const INLAGG = {
  citat: {
    bakgrund: (w, h) =>
      bg(w, h, C.ljus) + placeraLogotyp("liggande", "mork", 96, h - 96 - 40, { hojd: 40 }).svg,
    text: [
      {
        x: 96,
        y: 300,
        w: 860,
        size: 72,
        fill: C.petrol,
        vikt: "semibold",
        t: "”Ett citat från en kund eller en kollega får plats här.”",
      },
      {
        x: 96,
        y: 700,
        w: 860,
        size: 36,
        fill: C.dampad,
        vikt: "regular",
        t: "Namn Efternamn, roll och företag",
      },
    ],
  },
  nyhet: {
    bakgrund: (w, h) =>
      bg(w, h, C.petrol) +
      ikonform(w - 360, 80, 280, { box: T.petrolLinje, check: T.petrolLinje, sw: 3.2 }) +
      placeraLogotyp("liggande", "ljus", 96, h - 96 - 40, { hojd: 40 }).svg,
    text: [
      {
        x: 96,
        y: 520,
        w: 860,
        size: 80,
        fill: C.vit,
        vikt: "semibold",
        t: "Rubrik för en nyhet eller ett inlägg",
      },
      {
        x: 96,
        y: 790,
        w: 860,
        size: 36,
        fill: C.dis,
        vikt: "regular",
        t: "En kort rad som förklarar mer.",
      },
    ],
  },
  siffra: {
    bakgrund: (w, h) =>
      bg(w, h, C.djup) +
      `<rect x="96" y="250" width="96" height="10" fill="${C.orange}"/>` +
      placeraLogotyp("liggande", "ljus", 96, h - 96 - 40, { hojd: 40 }).svg,
    text: [
      { x: 96, y: 560, w: 880, size: 220, fill: C.vit, vikt: "semibold", t: "30 %" },
      {
        x: 96,
        y: 680,
        w: 860,
        size: 44,
        fill: C.dis,
        vikt: "regular",
        t: "Beskriv vad siffran betyder på en eller två rader.",
      },
    ],
  },
  bild: {
    bakgrund: (w, h) =>
      bg(w, h, C.vit) + placeraLogotyp("liggande", "mork", 96, h - 96 - 40, { hojd: 40 }).svg,
    foton: [[0, 0, 1080, 700]],
    text: [
      {
        x: 96,
        y: 830,
        w: 880,
        size: 56,
        fill: C.petrol,
        vikt: "semibold",
        t: "Rubrik under bilden",
      },
    ],
  },
};

async function linkedin(dir) {
  const omslag = (w, h) =>
    korfalt(w, h, { bakgrund: C.petrol, linje: T.petrolLinje, ruta: T.petrolLinje }).replace(
      /<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+" rx[^>]+>/,
      "",
    );

  const [fw, fh] = [1128 * 2, 191 * 2];
  await png(
    svgDok(
      fw,
      fh,
      omslag(fw, fh) +
        text(SLOGAN, fw * 0.62, fh * 0.56, fh * 0.17, C.vit, {
          ankare: "middle",
          vikt: "semibold",
        }),
    ),
    join(dir, "Företagssida omslag 1128x191.png"),
  );

  const [pw, ph] = [1584 * 2, 396 * 2];
  const logo = placeraLogotyp("liggande", "ljus", 0, 0, { hojd: ph * 0.16 });
  await png(
    svgDok(
      pw,
      ph,
      supergrafik(pw, ph, { bakgrund: C.petrol, box: T.petrolYta, check: T.petrolYta }) +
        placeraLogotyp("liggande", "ljus", pw - logo.w - ph * 0.22, ph * 0.22, { hojd: ph * 0.16 })
          .svg,
    ),
    join(dir, "Personlig banner 1584x396.png"),
  );

  const profil = (bakgrund, box, check) =>
    svgDok(
      400,
      400,
      bg(400, 400, bakgrund) +
        ikonform(200 - 21 * 5.4, 200 - 19.5 * 5.4, 216, { box, check, sw: 4.8 }),
    );
  await png(profil(C.vit, C.petrol, C.petrol), join(dir, "Profilbild vit 400x400.png"));
  await png(profil(C.petrol, C.vit, C.vit), join(dir, "Profilbild petrol 400x400.png"));
  await png(profil(C.djup, C.dis, C.dis), join(dir, "Profilbild djup 400x400.png"));

  const [w, h] = FORMAT["1x1"];
  const pptx = new pptxgen();
  pptx.defineLayout({ name: "KVADRAT", width: 7.5, height: 7.5 });
  pptx.layout = "KVADRAT";
  pptx.theme = { headFontFace: OFFICE_FONT, bodyFontFace: OFFICE_FONT };
  pptx.title = "Mantell LinkedIn-inlägg";
  pptx.company = company.name;
  const tum = (px) => (px / w) * 7.5;
  for (const [namn, k] of Object.entries(INLAGG)) {
    await png(inlaggSvg(namn), join(dir, `Inlägg ${namn} exempel.png`));

    const bild = await pngBuffer(svgDok(w, h, k.bakgrund(w, h)));
    pptx.defineSlideMaster({
      title: namn,
      objects: [
        {
          image: {
            x: 0,
            y: 0,
            w: 7.5,
            h: 7.5,
            data: `image/png;base64,${bild.toString("base64")}`,
          },
        },
        ...(k.foton ?? []).map(([x, y, fw2, fh2], i) => ({
          placeholder: {
            options: {
              name: `foto${i + 1}`,
              type: "pic",
              x: tum(x),
              y: tum(y),
              w: tum(fw2),
              h: tum(fh2),
            },
            text: "Lägg in ett foto",
          },
        })),
      ],
    });
    const slide = pptx.addSlide({ masterName: namn });
    for (const [i] of (k.foton ?? []).entries()) slide.addText("", { placeholder: `foto${i + 1}` });
    for (const t of k.text) {
      slide.addText(t.t, {
        x: tum(t.x),
        y: tum(t.y - t.size),
        w: tum(t.w),
        h: tum(t.size * 2.6),
        fontFace: OFFICE_FONT,
        fontSize: Math.round((t.size / w) * 7.5 * 72 * 0.98),
        bold: t.vikt === "semibold",
        color: t.fill.slice(1),
        valign: "top",
        margin: 0,
        paraSpaceBefore: 0,
        lineSpacingMultiple: 1.0,
      });
    }
  }
  writeFileSync(
    join(dir, "Mantell LinkedIn-inlägg.pptx"),
    await pptx.write({ outputType: "nodebuffer" }),
  );
}

export async function bilder(bas) {
  const bild = join(bas, "06 Bildmaterial");
  const grafiska = mapp(bild, "Kollage", "Grafiska");
  for (const [namn, rita] of Object.entries(KOLLAGE)) {
    for (const [format, [w, h]] of Object.entries(FORMAT)) {
      await sparaSvgOchPng(grafiska, `${namn}-${format}`, svgDok(w, h, rita(w, h)));
    }
  }
  await fotokollage(mapp(bild, "Kollage", "Med foton"));

  const monster = mapp(bild, "Mönster");
  for (const [namn, m] of Object.entries(MONSTER)) {
    await sparaSvgOchPng(monster, `monster-${namn}-ruta`, svgDok(m.n, m.n, m.inner), 400);
    await png(
      svgDok(1920, 1080, monsterYta(1920, 1080, namn)),
      join(monster, `monster-${namn}-1920x1080.png`),
    );
  }

  const skrivbord = mapp(bild, "Skrivbordsbakgrunder");
  for (const namn of ["rutnat-ljus", "rutnat-djup", "supergrafik-petrol", "flode-djup"]) {
    await png(
      svgDok(2560, 1440, KOLLAGE[namn](2560, 1440)),
      join(skrivbord, `${namn}-2560x1440.png`),
    );
  }

  await grafiskaElement(mapp(bild, "Grafiska element"));

  const tms = mapp(bas, "05 Mallar", "E-post och Teams", "Teams-bakgrunder");
  for (const v of ["ljus", "dis", "petrol", "djup"]) {
    await png(svgDok(1920, 1080, teams(1920, 1080, v)), join(tms, `Mantell Teams ${v}.png`));
  }

  await linkedin(mapp(bas, "07 Digitalt", "Sociala medier", "LinkedIn"));
}

export { KOLLAGE, MONSTER, monsterYta, teams, fotoyta, T as TONER };
