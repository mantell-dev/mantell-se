export const locales = ["sv", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "sv";

export const localeMeta: Record<Locale, { htmlLang: string; ogLocale: string; name: string }> = {
  sv: { htmlLang: "sv", ogLocale: "sv_SE", name: "Svenska" },
  en: { htmlLang: "en", ogLocale: "en_GB", name: "English" },
};

type Service = { title: string; fit: string; points: string[] };
type Step = { title: string; body: string };
type Value = { title: string; body: string };
type Reference = { company: string; focus: string; did: string };

export type Dictionary = {
  meta: { title: string; description: string };
  a11y: { skip: string; darkMode: string; switchLanguage: string; mainNav: string };
  nav: {
    services: string;
    analysis: string;
    references: string;
    network: string;
    contact: string;
    contactShort: string;
  };
  hero: { title: string; lead: string };
  services: {
    title: string;
    intro: string;
    scaleStart: string;
    scaleEnd: string;
    items: Service[];
  };
  analysis: {
    title: string;
    intro: string;
    stepLabel: string;
    replay: string;
    steps: Step[];
    cta: string;
  };
  references: { title: string; intro: string; items: Reference[] };
  network: { title: string; tagline: string; intro: string; items: Value[] };
  team: { title: string; intro: string; email: string; phone: string };
  footer: {
    orgNo: string;
    rights: string;
    tagline: string;
    navTitle: string;
    contactTitle: string;
    contactCta: string;
    toTop: string;
  };
  notFound: { title: string; body: string; home: string };
};

const references: Record<Locale, Reference[]> = {
  sv: [
    {
      company: "CaMa Gruppen",
      focus: "Lagerdrift",
      did: "Som partner står vi för en trygg lagerdrift och ger strategiskt stöd när logistiken utvecklas.",
    },
    {
      company: "SKG",
      focus: "Design och upphandling",
      did: "Vi tog ett helhetsgrepp om lagret, från design och upphandling till genomförande.",
    },
    {
      company: "Frigus AB",
      focus: "Partnerskap",
      did: "Vi är en central partner som med expertis och engagemang stärker Frigus logistik.",
    },
    {
      company: "Robetoy AB",
      focus: "Effektivisering",
      did: "Vi effektiviserade lagret och gjorde det redo för framtida expansion.",
    },
    {
      company: "Ohooj AB",
      focus: "Uppstart",
      did: "Vi var med från start, satte ord på behoven och gav lagret en trygg grund.",
    },
    {
      company: "Trendmark AB",
      focus: "Analys",
      did: "Vår analys och våra råd visade vägen till bättre logistik och stödde Trendmarks tillväxt.",
    },
  ],
  en: [
    {
      company: "CaMa Gruppen",
      focus: "Warehouse operations",
      did: "As their partner we provide reliable warehouse operations and strategic support as their logistics develops.",
    },
    {
      company: "SKG",
      focus: "Design and procurement",
      did: "We took an end-to-end approach to the warehouse, from design and procurement to delivery.",
    },
    {
      company: "Frigus AB",
      focus: "Partnership",
      did: "We are a key partner, bringing expertise and commitment to strengthen Frigus' logistics.",
    },
    {
      company: "Robetoy AB",
      focus: "Efficiency",
      did: "We streamlined the warehouse and made it ready for future expansion.",
    },
    {
      company: "Ohooj AB",
      focus: "Start-up",
      did: "We were involved from the start, put their needs into words and gave the warehouse a solid foundation.",
    },
    {
      company: "Trendmark AB",
      focus: "Analysis",
      did: "Our analysis and advice showed the way to better logistics and supported Trendmark's growth.",
    },
  ],
};

export const ui: Record<Locale, Dictionary> = {
  sv: {
    meta: {
      title: "Mantell – logistik- och verksamhetsutveckling i Göteborg",
      description:
        "Mantell hjälper företag att effektivisera lager och logistik med analyser, interimistisk lagerledning och långsiktigt partnerskap.",
    },
    a11y: {
      skip: "Hoppa till innehållet",
      darkMode: "Mörkt läge",
      switchLanguage: "Read in English",
      mainNav: "Huvudmeny",
    },
    nav: {
      services: "Tjänster",
      analysis: "Nulägesanalys",
      references: "Kunder",
      network: "Lagerverket",
      contact: "Kontakta oss",
      contactShort: "Kontakt",
    },
    hero: {
      title: "Er logistikutveckling är vårt fokus",
      lead: "Vi hittar flaskhalsarna i ert lager, visar vad de kostar och hjälper er att åtgärda dem. Med analyser, erfarna lagerchefer och ett långsiktigt partnerskap.",
    },
    services: {
      title: "Så hjälper vi er att växa",
      intro:
        "Som partner ger Mantell er både lösningar på akuta utmaningar och en långsiktig strategi för hållbar och lönsam logistik, med kvalitet, mätbara resultat och nära samarbete som grund.",
      scaleStart: "Akut behov",
      scaleEnd: "Långsiktigt partnerskap",
      items: [
        {
          title: "Interimistisk lagerledning",
          fit: "När lagret står utan ledning eller mitt i en stor förändring.",
          points: [
            "Erfaren lagerchef på plats snabbt",
            "Stabil drift under omställningen",
            "Förändringsarbetet drivs vidare",
          ],
        },
        {
          title: "Framtidsanalys",
          fit: "När ni planerar för tillväxt, nya flöden eller ett nytt lager.",
          points: [
            "Utgår från nulägesanalysen",
            "Underlag för layout, bemanning och system",
            "En plan som håller när ni växer",
          ],
        },
        {
          title: "Strategisk driftpartner",
          fit: "När ni vill lämna över driften och lägga kraften på kärnverksamheten.",
          points: [
            "Ansvar för den dagliga driften",
            "Löpande utveckling av layout och processer",
            "Ett lager som växer med verksamheten",
          ],
        },
      ],
    },
    analysis: {
      title: "Kostnadsfri nulägesanalys",
      intro:
        "Första steget är en analys av ert lager, utan kostnad. Den ger er underlag för att minska kostnader, höja kvaliteten och effektivisera.",
      stepLabel: "Steg",
      replay: "Spela upp steg",
      steps: [
        {
          title: "En nulägesbild av lagret",
          body: "Vi går igenom flöden, layout, bemanning och nyckeltal på plats.",
        },
        {
          title: "Flaskhalsar och kostnadsdrivare",
          body: "Vi pekar ut var tid och pengar försvinner, och varför.",
        },
        {
          title: "En åtgärdsplan",
          body: "Ni får konkreta, prioriterade åtgärder för lägre kostnader och högre lönsamhet.",
        },
      ],
      cta: "Kontakta oss för en nulägesanalys",
    },
    references: {
      title: "Från vision till resultat",
      intro: "Några av de företag vi har hjälpt att ta nästa steg, och vad vi gjorde för dem.",
      items: references.sv,
    },
    network: {
      title: "Lagerverket",
      tagline:
        "En mötesplats för samarbete, erfarenhetsutbyte och problemlösning för personer inom logistik, lager och supply chain.",
      intro:
        "De bästa resultaten skapas tillsammans. Lagerverket är vårt öppna nätverk för människor inom logistik, lager och supply chain.",
      items: [
        {
          title: "Varför ett nätverk?",
          body: "En kostnadsfri mötesplats utan försäljning, där erfarenheter delas och dialogen stärker branschen.",
        },
        {
          title: "Vad vi vill uppnå",
          body: "Ett nätverk som främjar lärande, innovation och långsiktiga relationer, där alla kan bidra.",
        },
        {
          title: "Hur vi gör det",
          body: "Vi samlar skickliga personer inom logistik och supply chain för att utbyta idéer och stötta varandra i vardagen.",
        },
      ],
    },
    team: {
      title: "Prata med oss",
      intro:
        "Vi har lång erfarenhet av logistik och verksamhetsutveckling, i Sverige och internationellt. Hör av dig direkt till den av oss som passar bäst.",
      email: "E-post",
      phone: "Telefon",
    },
    footer: {
      orgNo: "Org.nr",
      rights: "Alla rättigheter förbehållna.",
      tagline:
        "Logistik- och verksamhetsutveckling i Göteborg, från nulägesanalys till långsiktigt partnerskap.",
      navTitle: "På sidan",
      contactTitle: "Kontakt",
      contactCta: "Prata med oss",
      toTop: "Till toppen",
    },
    notFound: {
      title: "Sidan finns inte",
      body: "Länken kan vara gammal eller felstavad.",
      home: "Gå till startsidan",
    },
  },
  en: {
    meta: {
      title: "Mantell – logistics and business development in Gothenburg",
      description:
        "Mantell helps companies streamline warehousing and logistics through analysis, interim warehouse management and long-term partnership.",
    },
    a11y: {
      skip: "Skip to content",
      darkMode: "Dark mode",
      switchLanguage: "Läs på svenska",
      mainNav: "Main navigation",
    },
    nav: {
      services: "Services",
      analysis: "Assessment",
      references: "Clients",
      network: "Lagerverket",
      contact: "Contact us",
      contactShort: "Contact",
    },
    hero: {
      title: "Your logistics development is our focus",
      lead: "We find the bottlenecks in your warehouse, show what they cost and help you fix them. Through analysis, experienced warehouse managers and long-term partnership.",
    },
    services: {
      title: "How we help you grow",
      intro:
        "As your partner, Mantell solves urgent challenges and builds a long-term strategy for sustainable, profitable logistics, built on quality, measurable results and close collaboration.",
      scaleStart: "Urgent need",
      scaleEnd: "Long-term partnership",
      items: [
        {
          title: "Interim warehouse management",
          fit: "When the warehouse is without a manager or in the middle of major change.",
          points: [
            "An experienced manager on site, fast",
            "Stable operations through the change",
            "Improvement work keeps moving",
          ],
        },
        {
          title: "Future analysis",
          fit: "When you are planning for growth, new flows or a new warehouse.",
          points: [
            "Builds on the warehouse assessment",
            "A basis for layout, staffing and systems",
            "A plan that holds as you grow",
          ],
        },
        {
          title: "Strategic operations partner",
          fit: "When you want to hand over operations and focus on your core business.",
          points: [
            "Responsibility for daily operations",
            "Ongoing development of layout and processes",
            "A warehouse that grows with the business",
          ],
        },
      ],
    },
    analysis: {
      title: "Free warehouse assessment",
      intro:
        "The first step is an assessment of your warehouse, free of charge. It gives you a basis for lowering costs, raising quality and working more efficiently.",
      stepLabel: "Step",
      replay: "Replay step",
      steps: [
        {
          title: "A snapshot of your warehouse",
          body: "We review flows, layout, staffing and key figures on site.",
        },
        {
          title: "Bottlenecks and cost drivers",
          body: "We show where time and money are lost, and why.",
        },
        {
          title: "An action plan",
          body: "You get concrete, prioritised actions for lower costs and higher profitability.",
        },
      ],
      cta: "Contact us about an assessment",
    },
    references: {
      title: "From vision to results",
      intro: "Some of the companies we have helped take the next step, and what we did for them.",
      items: references.en,
    },
    network: {
      title: "Lagerverket",
      tagline:
        "A meeting place for collaboration, shared experience and problem solving for people in logistics, warehousing and supply chain.",
      intro:
        "The best results are created together. Lagerverket is our open network for people in logistics, warehousing and supply chain.",
      items: [
        {
          title: "Why a network?",
          body: "A free meeting place without sales pitches, where experience is shared and dialogue strengthens the industry.",
        },
        {
          title: "What we want to achieve",
          body: "A network that encourages learning, innovation and long-term relationships, where everyone can contribute.",
        },
        {
          title: "How we do it",
          body: "We bring together skilled people in logistics and supply chain to exchange ideas and support each other day to day.",
        },
      ],
    },
    team: {
      title: "Talk to us",
      intro:
        "We have long experience in logistics and business development, in Sweden and internationally. Get in touch directly with the person best suited to help.",
      email: "Email",
      phone: "Phone",
    },
    footer: {
      orgNo: "Reg. no.",
      rights: "All rights reserved.",
      tagline:
        "Logistics and business development in Gothenburg, from first assessment to long-term partnership.",
      navTitle: "On this page",
      contactTitle: "Contact",
      contactCta: "Talk to us",
      toTop: "Back to top",
    },
    notFound: {
      title: "Page not found",
      body: "The link may be outdated or mistyped.",
      home: "Go to the home page",
    },
  },
};
