export const locales = ["sv", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "sv";

export const localeMeta: Record<Locale, { htmlLang: string; ogLocale: string; name: string }> = {
  sv: { htmlLang: "sv", ogLocale: "sv_SE", name: "Svenska" },
  en: { htmlLang: "en", ogLocale: "en_GB", name: "English" },
};

type Service = { title: string; body: string };
type Step = { title: string; body: string };
type Value = { title: string; body: string };
type Reference = { company: string; quote: string };

export type Dictionary = {
  meta: { title: string; description: string };
  a11y: { skip: string; menu: string; darkMode: string; switchLanguage: string; mainNav: string };
  nav: { services: string; analysis: string; references: string; network: string; team: string };
  hero: { title: string; lead: string; cta: string; call: string };
  services: { title: string; intro: string; items: Service[] };
  analysis: { title: string; intro: string; steps: Step[]; cta: string };
  references: { title: string; intro: string; items: Reference[] };
  values: { title: string; intro: string; items: Value[] };
  network: { title: string; intro: string; items: Value[] };
  team: { title: string; intro: string; email: string; phone: string };
  footer: { orgNo: string; rights: string };
  notFound: { title: string; body: string; home: string };
};

const references: Record<Locale, Reference[]> = {
  sv: [
    {
      company: "CaMa Gruppen",
      quote:
        "Partnerskapet med Mantell ger oss trygg lagerdrift, strategiskt stöd och stärkt logistik.",
    },
    {
      company: "SKG",
      quote:
        "Vi valde Mantell för deras helhetsgrepp från design och upphandling till genomförande.",
    },
    {
      company: "Frigus AB",
      quote: "Mantell är en central partner som med expertis och engagemang stärker Frigus.",
    },
    {
      company: "Robetoy AB",
      quote:
        "Med Mantells hjälp har vi effektiviserat lagret och står redo för framtida expansion.",
    },
    {
      company: "Ohooj AB",
      quote:
        "Att ta in Mantell från start gav oss trygghet och de kunde snabbt sätta ord på våra behov.",
    },
    {
      company: "Trendmark AB",
      quote:
        "Mantells analys och råd har visat vägen för bättre logistik och stärkt Trendmarks tillväxt.",
    },
  ],
  en: [
    {
      company: "CaMa Gruppen",
      quote:
        "Our partnership with Mantell gives us reliable warehouse operations, strategic support and stronger logistics.",
    },
    {
      company: "SKG",
      quote:
        "We chose Mantell for their end-to-end approach, from design and procurement to delivery.",
    },
    {
      company: "Frigus AB",
      quote: "Mantell is a key partner whose expertise and commitment make Frigus stronger.",
    },
    {
      company: "Robetoy AB",
      quote:
        "With Mantell's help we've streamlined our warehouse and are ready for future expansion.",
    },
    {
      company: "Ohooj AB",
      quote:
        "Bringing Mantell in from the start gave us confidence, and they quickly put our needs into words.",
    },
    {
      company: "Trendmark AB",
      quote:
        "Mantell's analysis and advice showed the way to better logistics and strengthened Trendmark's growth.",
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
      menu: "Meny",
      darkMode: "Mörkt läge",
      switchLanguage: "Read in English",
      mainNav: "Huvudmeny",
    },
    nav: {
      services: "Tjänster",
      analysis: "Nulägesanalys",
      references: "Kunder",
      network: "Lagerverket",
      team: "Kontakt",
    },
    hero: {
      title: "Er logistikutveckling är vårt fokus.",
      lead: "Vi hittar flaskhalsarna i ert lager, visar vad de kostar och hjälper er att åtgärda dem. Med analyser, erfarna lagerchefer och ett långsiktigt partnerskap.",
      cta: "Boka en kostnadsfri nulägesanalys",
      call: "eller ring Anders på 0760-23 00 83",
    },
    services: {
      title: "Så hjälper vi er att växa",
      intro:
        "Som partner ger Mantell er både lösningar på akuta utmaningar och en långsiktig strategi för hållbar och lönsam logistik.",
      items: [
        {
          title: "Framtidsanalys",
          body: "Vi kartlägger flöden, kostnader och produktivitet och identifierar flaskhalsarna. Ni får en tydlig åtgärdsplan för bättre effektivitet, leveranskvalitet och kundnöjdhet.",
        },
        {
          title: "Interimistisk lagerledning",
          body: "Erfarna lagerchefer som snabbt tar över ledningen vid omställning eller tillväxt. De håller driften stabil och driver förändringsarbetet framåt.",
        },
        {
          title: "Strategisk driftpartner",
          body: "Vi tar ansvar för den dagliga lagerdriften och utvecklar samtidigt layout, processer och arbetssätt, så att lagret växer med verksamheten.",
        },
      ],
    },
    analysis: {
      title: "Kostnadsfri nulägesanalys",
      intro:
        "Första steget är en analys av ert lager, utan kostnad. Den ger er underlag för att minska kostnader, höja kvaliteten och effektivisera.",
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
      intro: "Några av de företag vi har hjälpt att ta nästa steg.",
      items: references.sv,
    },
    values: {
      title: "Det vi tror på",
      intro: "Vi hjälper människor och företag att växa, med kunskap, hälsa och styrka som grund.",
      items: [
        {
          title: "Kvalitet",
          body: "Fokus, noggrannhet och hög standard i allt vi gör. Rätt balans mellan arbete och återhämtning ger resultat som håller över tid.",
        },
        {
          title: "Resultat",
          body: "Vi mäter och levererar konkreta förbättringar. Med fokus och struktur blir arbetet effektivt och resultaten tydliga i hela logistikkedjan.",
        },
        {
          title: "Samarbete",
          body: "Vi bygger relationer på öppenhet och tillit. Tillsammans med våra kunder skapar vi drivkraft och framgång.",
        },
      ],
    },
    network: {
      title: "Lagerverket",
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
        "Vi som grundade Mantell har lång erfarenhet av logistik och verksamhetsutveckling, i Sverige och internationellt. Hör av dig direkt till den av oss som passar bäst.",
      email: "E-post",
      phone: "Telefon",
    },
    footer: { orgNo: "Org.nr", rights: "Alla rättigheter förbehållna." },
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
      menu: "Menu",
      darkMode: "Dark mode",
      switchLanguage: "Läs på svenska",
      mainNav: "Main navigation",
    },
    nav: {
      services: "Services",
      analysis: "Assessment",
      references: "Clients",
      network: "Lagerverket",
      team: "Contact",
    },
    hero: {
      title: "Your logistics development is our focus.",
      lead: "We find the bottlenecks in your warehouse, show what they cost and help you fix them. Through analysis, experienced warehouse managers and long-term partnership.",
      cta: "Book a free assessment",
      call: "or call Anders on +46 760 23 00 83",
    },
    services: {
      title: "How we help you grow",
      intro:
        "As your partner, Mantell solves urgent challenges and builds a long-term strategy for sustainable, profitable logistics.",
      items: [
        {
          title: "Future analysis",
          body: "We map flows, costs and productivity and identify the bottlenecks. You get a clear action plan for better efficiency, delivery quality and customer satisfaction.",
        },
        {
          title: "Interim warehouse management",
          body: "Experienced warehouse managers who quickly take charge during change or growth. They keep operations stable while driving improvement.",
        },
        {
          title: "Strategic operations partner",
          body: "We take responsibility for daily warehouse operations while developing layout, processes and ways of working, so the warehouse grows with the business.",
        },
      ],
    },
    analysis: {
      title: "Free warehouse assessment",
      intro:
        "The first step is an assessment of your warehouse, free of charge. It gives you a basis for lowering costs, raising quality and working more efficiently.",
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
      intro: "Some of the companies we have helped take the next step.",
      items: references.en,
    },
    values: {
      title: "What we believe in",
      intro: "We help people and companies grow, built on knowledge, health and strength.",
      items: [
        {
          title: "Quality",
          body: "Focus, precision and high standards in everything we do. The right balance between work and recovery gives results that last.",
        },
        {
          title: "Results",
          body: "We measure and deliver concrete improvements. Focus and structure make the work efficient and the results clear across the supply chain.",
        },
        {
          title: "Collaboration",
          body: "We build relationships on openness and trust. Together with our clients we create momentum and success.",
        },
      ],
    },
    network: {
      title: "Lagerverket",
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
        "Mantell's founders have long experience in logistics and business development, in Sweden and internationally. Get in touch directly with the person best suited to help.",
      email: "Email",
      phone: "Phone",
    },
    footer: { orgNo: "Reg. no.", rights: "All rights reserved." },
    notFound: {
      title: "Page not found",
      body: "The link may be outdated or mistyped.",
      home: "Go to the home page",
    },
  },
};
