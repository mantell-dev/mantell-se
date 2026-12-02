import {
  copyFileSync,
  globSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import JSZip from "jszip";
import { C, FARGER, mapp, png, root, svgDok, temaThmx, text } from "./lib.mjs";
import { bilder } from "./paket/bilder.mjs";
import { lasForst, manual } from "./paket/manual.mjs";
import { office } from "./paket/office.mjs";
import { signaturer } from "./paket/signatur.mjs";
import { tryck } from "./paket/tryck.mjs";

const NAMN = "Mantell Grafisk profil";
const ut = join(root, "paket");
const bas = join(ut, NAMN);

const UPPSTALLNINGAR = {
  liggande: "Liggande",
  staende: "Stående",
  ikon: "Ikon",
  ordbild: "Ordbild",
};

function kopiera(fran, till, filter = () => true) {
  mapp(till);
  for (const fil of readdirSync(fran).filter(filter))
    copyFileSync(join(fran, fil), join(till, fil));
}

function logotyper() {
  for (const [nyckel, mappnamn] of Object.entries(UPPSTALLNINGAR)) {
    for (const format of ["svg", "png", "pdf"]) {
      kopiera(
        join(root, "logotyp", format),
        join(bas, "02 Logotyp", mappnamn, format.toUpperCase()),
        (f) => f.startsWith(`mantell-${nyckel}-`),
      );
    }
  }
}

async function farger() {
  const dir = mapp(bas, "03 Färger");
  kopiera(join(root, "farger"), dir);
  await temaThmx(join(dir, "Mantell.thmx"));
  const w = 1800;
  const h = 900;
  const bw = w / FARGER.length;
  const ljusa = ["#ebf4f7", "#f2f6f8"];
  const body =
    `<rect width="${w}" height="${h}" fill="${C.vit}"/>` +
    FARGER.map((f, i) => {
      const x = i * bw;
      const fg = ljusa.includes(f.hex) ? C.text : C.vit;
      const rader = [
        f.namn,
        f.hex.toUpperCase(),
        `RGB ${f.rgb.join(" ")}`,
        `CMYK ${f.cmyk.join(" ")}`,
      ];
      return (
        `<rect x="${x}" y="0" width="${bw}" height="${h}" fill="${f.hex}"/>` +
        rader
          .map((r, j) =>
            text(r, x + 36, h - 200 + j * 44, j === 0 ? 40 : 28, fg, {
              vikt: j === 0 ? "semibold" : "regular",
            }),
          )
          .join("")
      );
    }).join("");
  await png(svgDok(w, h, body), join(dir, "Mantell färger.png"));
}

const TYPSNITT_TXT = `Typsnitt för Mantell

Source Sans 3 (rubriker och brödtext)
  I Word, Excel, PowerPoint och Outlook: välj Source Sans Pro. Det är ett
  molntypsnitt i Microsoft 365 och behöver inte installeras.
  I Google Docs, Sheets och Slides: Teckensnitt, Fler teckensnitt, sök på
  Source Sans 3.
  För Adobe-program och andra designprogram: installera filerna i mappen
  Source Sans 3.

Saira (bara logotypen)
  Ordbilden i logotypen är redan omvandlad till kurvor. Saira behövs bara
  om någon ska rita om logotypen.

Installera
  Windows: markera filerna, högerklicka och välj Installera för alla användare.
  Mac: dubbelklicka på filen och välj Installera.

Licens
  Båda typsnitten har SIL Open Font License 1.1 (OFL.txt) och får användas
  fritt, även kommersiellt.
`;

function typsnitt() {
  const dir = mapp(bas, "04 Typsnitt");
  for (const familj of ["Source Sans 3", "Saira"])
    kopiera(join(root, "typsnitt", familj), join(dir, familj));
  writeFileSync(join(dir, "Installera typsnitten.txt"), TYPSNITT_TXT.replace(/\n/g, "\r\n"));
}

function webb() {
  kopiera(join(root, "webb"), join(bas, "07 Digitalt", "Webb"), (f) => f !== "epost-logotyp.png");
}

async function zip() {
  const z = new JSZip();
  for (const fil of globSync("**/*", { cwd: bas })) {
    const full = join(bas, fil);
    if (statSync(full).isFile()) {
      z.file(`${NAMN}/${relative(bas, full).replaceAll("\\", "/")}`, readFileSync(full));
    }
  }
  const buf = await z.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 9 },
  });
  writeFileSync(join(ut, `${NAMN}.zip`), buf);
  return buf.length;
}

rmSync(ut, { recursive: true, force: true });
mapp(bas);
await lasForst(bas);
await manual(bas);
logotyper();
await farger();
typsnitt();
await office(mapp(bas, "05 Mallar"));
signaturer(bas);
await bilder(bas);
webb();
await tryck(bas);
const storlek = await zip();
console.log(`Klart: paket/${NAMN}.zip, ${(storlek / 1024 / 1024).toFixed(1)} MB.`);
