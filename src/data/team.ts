import type { Locale } from "../i18n/ui";

export type TeamMember = {
  name: string;
  initials: string;
  role: Record<Locale, string>;
  email: string;
  phone: { display: string; international: string; href: string };
};

export const team: TeamMember[] = [
  {
    name: "Anders Fåhraeus",
    initials: "AF",
    role: { sv: "Dataanalys och lösningsdesign", en: "Data analysis and solution design" },
    email: "af@mantell.se",
    phone: {
      display: "0760-23 00 83",
      international: "+46 760 23 00 83",
      href: "tel:+46760230083",
    },
  },
  {
    name: "Henrik Bohlin",
    initials: "HB",
    role: {
      sv: "Affärsutveckling och projektledning",
      en: "Business development and project management",
    },
    email: "hb@mantell.se",
    phone: {
      display: "0723-76 06 30",
      international: "+46 723 76 06 30",
      href: "tel:+46723760630",
    },
  },
  {
    name: "Radislav Kondic",
    initials: "RK",
    role: { sv: "Operativ ledning och effektivitet", en: "Operations management and efficiency" },
    email: "rk@mantell.se",
    phone: {
      display: "0722-23 97 32",
      international: "+46 722 23 97 32",
      href: "tel:+46722239732",
    },
  },
];

export const company = {
  name: "Mantell Logistik AB",
  orgNo: "559457-1464",
  address: "EA Rosengrens gata 4, Göteborg",
};
