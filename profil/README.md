# Mantells grafiska profil

Logotyper, ikoner, färger, typsnitt, mallar och bildmaterial för Mantell Logistik AB. Allt byggs från skripten i `scripts/`, så ändra inte filerna i `logotyp/`, `webb/`, `farger/` eller `kalla/` för hand.

## Mappar

```
profil/
├── logotyp/
│   ├── svg/      Vektor för webb, Office och de flesta program
│   ├── png/      Bild med genomskinlig bakgrund, när SVG inte fungerar
│   └── pdf/      Vektor för tryck
├── webb/         Favicon, appikoner, delningsbild och logotyp för e-post
├── farger/       Färgerna som JSON, CSS och Adobe-palett (.ase)
├── kalla/        Logotypens geometri, som sajten läser
├── typsnitt/     Source Sans 3 med licens
├── scripts/
│   ├── bygg.mjs  Logotyper, webbikoner och färgfiler
│   ├── paket.mjs Paketet för SharePoint
│   └── paket/    Manual, Office-mallar, bildmaterial, trycksaker och signaturer
└── paket/        Byggt paket och zip, inte incheckat
```

## Paketet för SharePoint

`npm run paket` bygger mappen `paket/Mantell Grafisk profil/` och en zip av den. Mappen läggs på SharePoint så att alla kommer åt den.

```
Mantell Grafisk profil/
├── 00 Läs först.pdf
├── 01 Grafisk manual/
├── 02 Logotyp/          Liggande, Stående, Ikon och Ordbild som SVG, PNG och PDF
├── 03 Färger/           Palett, Office-tema och Adobe-palett
├── 04 Typsnitt/         Source Sans 3 med installationsguide
├── 05 Mallar/           Word, PowerPoint, Excel, Office-tema, e-postsignatur och Teams
├── 06 Bildmaterial/     Kollage, mönster, grafiska element och skrivbordsbakgrunder
├── 07 Digitalt/         Webbikoner och LinkedIn
└── 08 Trycksaker/       Visitkort, brevpapper och kuvert i CMYK
```

Office-mallarna använder typsnittsnamnet Source Sans Pro, som är molntypsnittet i Microsoft 365. Uppgifter om företaget och medarbetarna hämtas från `src/data/team.ts`, så visitkort och signaturer följer med när den filen ändras. E-postsignaturens logotyp hämtas från `https://mantell.se/epost/mantell.png`.

Filerna heter `mantell-<uppställning>-<färg>.<format>`, till exempel `mantell-liggande-farg.svg`.

## Logotyp

Logotypen består av ikonen och ordbilden Mantell. I den liggande logotypen är rutan lika hög som M:et, och bocken når upp till samma höjd som ll.

| Uppställning | Använd till                                                      |
| ------------ | ---------------------------------------------------------------- |
| `liggande`   | Förstahandsvalet. Webb, dokument, e-postsignatur, presentationer |
| `staende`    | Smala ytor: roll-ups, skyltar, profilbilder med text             |
| `ikon`       | Favicon, appikon, profilbild och små ytor där namnet syns ändå   |
| `ordbild`    | När ikonen redan syns i närheten, eller ytan är mycket bred      |

| Färg           | Utseende               | Använd på                                                  |
| -------------- | ---------------------- | ---------------------------------------------------------- |
| `mork`         | Enfärgad petrol        | Vit eller ljus bakgrund. Förstahandsvalet                  |
| `ljus`         | Enfärgad vit           | Petrol, Djup, foton och andra färgytor. Förstahandsvalet   |
| `svart`        | Enfärgad svart         | Svartvitt tryck, stämplar, gravyr                          |
| `farg`         | Petrol med orange bock | Ljus bakgrund, bara när accenten behövs                    |
| `farg-negativ` | Vit med orange bock    | Djup (#0E1F25), bara när accenten behövs. Aldrig på petrol |

Logotypen är enfärgad i första hand. Mallar, trycksaker, webb och bildmaterial använder `mork` och `ljus`. Alla uppställningar finns i alla fem färger. Ordbilden har ingen bock, så där ser `farg` ut som `mork` och `farg-negativ` som `ljus`.

**Frizon.** Lämna fritt utrymme runt logotypen som är minst lika stort som höjden på bokstaven a i ordbilden.

**Minsta storlek.** Liggande logotyp minst 20 px hög på skärm och 6 mm i tryck. Ikonen minst 16 px och 5 mm.

**Undvik**

- Orange bock på petrol eller havsblå. Kontrasten blir för låg, använd `ljus`.
- Att ändra färger, proportioner eller avstånd, eller att rotera logotypen.
- Skuggor, konturer och effekter.
- Att skriva Mantell i ett annat typsnitt i stället för att använda ordbilden.

## Ikonen

En öppen ruta med rundade hörn och en bock som går ut genom öppningen. Rutan är både en checkbox och ett kolli. Den är ritad i ett rutnät på 40 × 40 och linjerna är nästan lika tjocka som stammarna i ordbilden. I favicon och appikoner är linjerna lite kraftigare så att ikonen syns i små storlekar.

## Färger

| Färg    | HEX     | RGB         | CMYK        | Roll                                      |
| ------- | ------- | ----------- | ----------- | ----------------------------------------- |
| Petrol  | #264854 | 38 72 84    | 55 14 0 67  | Huvudfärg: logotyp, rubriker och ytor     |
| Havsblå | #4D90A8 | 77 144 168  | 54 14 0 34  | Linjer, detaljer, länkar på mörk bakgrund |
| Dis     | #EBF4F7 | 235 244 247 | 5 1 0 3     | Ljusa ytor och text på petrol             |
| Ljus    | #F2F6F8 | 242 246 248 | 2 1 0 3     | Bakgrund                                  |
| Djup    | #0E1F25 | 14 31 37    | 62 16 0 85  | Mörk bakgrund                             |
| Orange  | #CC6600 | 204 102 0   | 0 50 100 20 | Accent: markeringar, linjer och knappar   |

Petrol, Havsblå, Dis och Ljus kommer från den tidigare profilen. Djup och Orange är nya.

CMYK-värdena är omräknade från RGB och bara ungefärliga. Be tryckeriet om ett provtryck, eller om en Pantone-matchning om färgerna måste bli exakta.

**Kontrast** (WCAG)

- Petrol mot vitt 9,8:1, fungerar till all text.
- Orange mot vitt 3,8:1 och mot Djup 4,4:1. Räcker till grafik och stor text, inte till brödtext.
- Text på orange ska vara mörk (#0B1C22), 4,5:1.
- Havsblå mot vitt 3,6:1. Inte till brödtext på ljus bakgrund.
- Orange mot petrol 2,6:1. Undvik.

## Typsnitt

**Source Sans 3** används överallt, även i logotypen. Ordbilden är satt i Medium (500) med den alternativa raka formen av l och är omvandlad till kurvor, så ingen behöver ha typsnittet installerat för att använda logotypen.

Till rubriker och brödtext:

| Miljö                            | Så hittar du typsnittet                                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------- |
| Webbplatsen                      | Laddas av sajten, inget att göra                                                               |
| Word, Excel, PowerPoint, Outlook | Välj **Source Sans Pro**. Det är ett molntypsnitt i Microsoft 365 och laddas ner första gången |
| Google Docs, Sheets, Slides      | Teckensnitt → Fler teckensnitt → sök på **Source Sans 3**                                      |

Source Sans Pro är den äldre versionen av Source Sans 3 och ser likadan ut. Rubriker sätts i SemiBold (600) och brödtext i Regular (400). I Office sätts rubrikerna i fetstil. Om typsnittet saknas, använd Arial.

## Webb

`webb/` innehåller favicon (som byter färg i mörkt läge), appikoner i 180, 192 och 512 px, en delningsbild i 1200 × 630 px och logotypen till e-postsignaturen. Byggskriptet kopierar favicon, Apple-ikon, delningsbild och e-postlogotyp till sajtens `public/`.

## Uppdatera filerna

```sh
cd profil
npm ci
npm run bygg     # logotyper, webb och färger
npm run paket    # allt ovan och paketet för SharePoint
```

Ordbildens typsnitt och ikonens mått står i början av `scripts/bygg.mjs`. Kör om bygget efter varje ändring och committa de nya filerna. Paketet checkas inte in. Bygg det och ersätt mappen på SharePoint.

## Licenser

Source Sans 3 är licensierat under SIL Open Font License 1.1 och får användas fritt, även kommersiellt.
