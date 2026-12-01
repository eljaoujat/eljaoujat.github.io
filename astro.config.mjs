import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { copyStaticTrees, flattenHtmlDirs } from './tools/astro-copy-static.mjs';

// Permalinks Jekyll conservés : /YYYY/MM/DD/slug.html, /about/, /contact/ ...
export default defineConfig({
  site: 'https://eljoujat.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    sitemap({ serialize: (item) => ({ ...item, url: item.url.replace(/\.html\/$/, '.html') }) }),
    flattenHtmlDirs(),
    // Contenu servi tel quel mais conservé à sa place d'origine (URLs raw.githubusercontent
    // des flux podcast, repos p2 Eclipse) : copié dans dist/ après le build.
    copyStaticTrees(['about/podcasts', 'updates', 'updates_thycho', 'labs']),
  ],
});
