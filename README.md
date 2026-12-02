# mantell.se

Webbplatsen för Mantell Logistik AB. Statisk sajt byggd med [Astro](https://astro.build), på svenska och engelska, med ljust och mörkt läge.

## Kom igång

Kräver Node.js 24 eller senare (se `.node-version`).

```sh
npm ci
npm run dev      # http://localhost:4321
```

| Kommando          | Gör                                  |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Startar utvecklingsserver            |
| `npm run build`   | Bygger sajten till `dist/`           |
| `npm run preview` | Visar det byggda resultatet lokalt   |
| `npm run check`   | Typkontroll och Astro-diagnostik     |
| `npm run format`  | Formaterar koden med Prettier        |
| `npm run lint`    | Kontrollerar formatering (körs i CI) |

## Struktur

```
public/            statiska filer: säkerhetsheaders, skript, favicon, robots
src/
  components/      sidkomponenter
  i18n/            texter (sv, en) och språkhjälpare
  layouts/         gemensam sidlayout
  pages/           routes: / (svenska) och /en/ (engelska)
  styles/          designtokens och globala stilar
```

## Texter och språk

Alla texter ligger i `src/i18n/`. Svenska är standard och serveras på `/`, engelska på `/en/`.

## Arbetsflöde

`main` är skyddad. Ändringar görs i en branch och mergas via pull request när CI är grön.
Dependabot föreslår uppdateringar varje måndag.

## Säkerhet

- Statisk sajt utan server, databas eller formulär.
- Strikt Content Security Policy och säkerhetsheaders i `public/_headers`.
- Inga tredjepartsskript eller externa typsnitt. Allt laddas från samma domän.
- Sårbarheter rapporteras enligt [SECURITY.md](SECURITY.md).

© Mantell Logistik AB. Alla rättigheter förbehållna.
