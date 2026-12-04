import type { Locale } from "../i18n/ui";

type Phone = { display: string; international: string; href: string };

export type TeamMember = {
  name: string;
  initials: string;
  role: Record<Locale, string>;
  email?: string;
  phone?: Phone;
};

export const team: TeamMember[] = [
  {
    name: "Anders Fåhraeus",
    initials: "AF",
    role: { sv: "VD och affärsutveckling", en: "CEO and business development" },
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
    role: {
      sv: "Operativ ledning och affärsutveckling",
      en: "Operations management and business development",
    },
    email: "rk@mantell.se",
    phone: {
      display: "0722-23 97 32",
      international: "+46 722 23 97 32",
      href: "tel:+46722239732",
    },
  },
  {
    name: "Asmir Huskic Palmgren",
    initials: "AH",
    role: {
      sv: "Operativ ledning och projektledning",
      en: "Operations management and project management",
    },
    email: "ah@mantell.se",
    phone: {
      display: "0705-76 23 74",
      international: "+46 705 76 23 74",
      href: "tel:+46705762374",
    },
  },
  {
    name: "Linus Ansas",
    initials: "LA",
    role: {
      sv: "Logistikutveckling och projektledning",
      en: "Logistics development and project management",
    },
    email: "la@mantell.se",
    phone: {
      display: "0723-71 97 65",
      international: "+46 723 71 97 65",
      href: "tel:+46723719765",
    },
  },
];

export const company = {
  name: "Mantell Logistik AB",
  orgNo: "559457-1464",
  address: "EA Rosengrens gata 4, Göteborg",
};
