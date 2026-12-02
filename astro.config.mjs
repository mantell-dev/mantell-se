// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://mantell.se",
  trailingSlash: "ignore",
  i18n: {
    locales: ["sv", "en"],
    defaultLocale: "sv",
    routing: { prefixDefaultLocale: false },
  },
  build: {
    // Keeps all CSS in external files so the CSP can forbid inline styles.
    inlineStylesheets: "never",
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "sv",
        locales: { sv: "sv-SE", en: "en-GB" },
      },
    }),
  ],
});
