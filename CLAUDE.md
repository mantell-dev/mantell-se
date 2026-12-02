# mantell.se

Statisk Astro-sajt för Mantell Logistik AB. Svenska på `/`, engelska på `/en/`. Ljust och mörkt läge.

## Konventioner

- Alla texter ligger i `src/i18n/ui.ts`. Lägg aldrig in text direkt i komponenter. Varje nyckel finns på både `sv` och `en`.
- Färger, typografi och avstånd kommer från tokens i `src/styles/tokens.css`. Inga hårdkodade färger i komponenter. Färger anges med `light-dark()`.
- CSP:n i `public/_headers` tillåter inga inline-skript och inga inline-stilar. Använd inte `style=`-attribut, `<script>` utan `src` eller tredjepartsresurser. Klientskript ligger i `public/scripts/`.
- Logotyp, ikoner och färgfiler byggs i `profil/` med `npm run bygg`. Ändra inte de genererade filerna för hand. Riktlinjerna står i `profil/README.md`.
- Rörelse ska vara subtil, och `prefers-reduced-motion` gäller alltid.
- Kommentarer bara där koden själv behöver förklaras.
- Kör `npm run lint`, `npm run check` och `npm run build` innan push.
- `main` är skyddad. Arbeta i branch och mergea via PR.
