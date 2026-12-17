// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://giano-montano.github.io',
  trailingSlash: 'ignore',
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      // /en está preparado pero todavía sin contenido: fuera del sitemap.
      filter: (page) => !page.includes('/en/') && !page.includes('/404'),
      i18n: { defaultLocale: 'es', locales: { es: 'es-PE' } },
    }),
  ],
  build: { inlineStylesheets: 'always' },
});
