import { copyFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { C, company, logotyp, mapp, root, team } from "../lib.mjs";

const LOGO_URL = `https://${company.web}/epost/mantell.png`;
const LOGO_HOJD = 22;
const FONT = "'Source Sans Pro', 'Source Sans 3', Arial, sans-serif";

function signatur(p) {
  const bredd = Math.round(LOGO_HOJD * logotyp("liggande", "mork").ratio);
  const lank = `color:${C.petrol};text-decoration:none`;
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;font-family:${FONT};font-size:13px;line-height:1.45;color:${C.text}">
  <tr><td style="font-size:14px;font-weight:bold;color:${C.petrol}">${p.namn}</td></tr>
  <tr><td style="color:${C.dampad}">${p.roll}</td></tr>
  <tr><td style="padding-top:8px">${p.telefon} &nbsp;|&nbsp; <a href="mailto:${p.epost}" style="${lank}">${p.epost}</a></td></tr>
  <tr><td style="padding-top:12px"><a href="https://${company.web}" style="${lank}"><img src="${LOGO_URL}" width="${bredd}" height="${LOGO_HOJD}" alt="Mantell" style="display:block;border:0"></a></td></tr>
  <tr><td style="padding-top:6px;font-size:12px;color:${C.dampad}">${company.name}, ${company.address} &nbsp;|&nbsp; <a href="https://${company.web}" style="color:${C.dampad};text-decoration:none">${company.web}</a></td></tr>
</table>`;
}

const sidan = (personer) => `<!doctype html>
<html lang="sv">
<head>
<meta charset="utf-8">
<title>Mantell e-postsignaturer</title>
<style>
body { margin: 0; padding: 40px 24px; background: ${C.ljus}; font-family: ${FONT}; color: ${C.text}; }
main { max-width: 760px; margin: 0 auto; }
h1 { color: ${C.petrol}; font-weight: 600; margin: 0 0 8px; }
ol { padding-left: 20px; line-height: 1.6; }
.kort { background: #fff; border: 1px solid ${C.linje}; padding: 24px; margin: 16px 0 32px; }
h2 { font-size: 16px; color: ${C.petrol}; margin: 32px 0 0; }
</style>
</head>
<body>
<main>
<h1>E-postsignaturer</h1>
<p>Kopiera din signatur och klistra in den i Outlook.</p>
<ol>
<li>Markera allt inne i rutan under ditt namn, från namnet till webbadressen, och kopiera (Ctrl+C).</li>
<li>Outlook på webben och nya Outlook: Inställningar → Konto → Signaturer. Klassiska Outlook: Arkiv → Alternativ → E-post → Signaturer.</li>
<li>Skapa en ny signatur, klistra in (Ctrl+V) och spara. Välj den som standard för nya meddelanden och svar.</li>
</ol>
<p>Logotypen hämtas från ${company.web} och syns när den nya webbplatsen är publicerad. Fram till dess kan du ta bort bildrutan i signaturen och lägga in filen <em>Mantell logotyp för signatur.png</em> från den här mappen med Infoga bild, 22 pixlar hög.</p>
${personer.map((p) => `<h2>${p.namn}</h2>\n<div class="kort">\n${signatur(p)}\n</div>`).join("\n")}
</main>
</body>
</html>
`;

export function signaturer(bas) {
  const dir = mapp(bas, "05 Mallar", "E-post och Teams", "E-postsignatur");
  const personer = [
    ...team.map((p) => ({
      namn: p.name,
      roll: p.role.sv,
      telefon: p.phone.display,
      epost: p.email,
    })),
    {
      namn: "Förnamn Efternamn",
      roll: "Roll eller titel",
      telefon: "07XX-XX XX XX",
      epost: "xx@mantell.se",
    },
  ];
  writeFileSync(join(dir, "Öppna mig – e-postsignaturer.html"), sidan(personer));
  copyFileSync(join(root, "webb/epost-logotyp.png"), join(dir, "Mantell logotyp för signatur.png"));
  for (const p of personer.slice(0, -1)) {
    writeFileSync(
      join(dir, `${p.namn}.htm`),
      `<!doctype html>\n<html lang="sv"><head><meta charset="utf-8"><title>${p.namn}</title></head><body>\n${signatur(p)}\n</body></html>\n`,
    );
  }
}
