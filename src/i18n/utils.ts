import { defaultLocale, locales, ui, type Locale } from "./ui";

export function isLocale(value: string | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function getLocale(currentLocale: string | undefined): Locale {
  return isLocale(currentLocale) ? currentLocale : defaultLocale;
}

export function t(locale: Locale) {
  return ui[locale];
}

export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === defaultLocale ? clean : `/${locale}${clean}`;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "sv" ? "en" : "sv";
}
