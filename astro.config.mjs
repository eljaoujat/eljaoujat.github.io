import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import { copyStaticTrees, flattenHtmlDirs } from './tools/astro-copy-static.mjs';
import { rehypeImgAttrs } from './tools/rehype-img-attrs.mjs';

// Pages kept out of the index (placeholders) and therefore out of the sitemap.
const NOINDEX_PATHS = ['/archive/', '/projects/'];

// Jekyll permalinks kept: /YYYY/MM/DD/slug.html, /about/, /contact/ ...
export default defineConfig({
  site: 'https://eljoujat.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Astro 7: plugins are passed to the processor (the legacy markdown.rehypePlugins key is deprecated).
  markdown: { processor: unified({ rehypePlugins: [rehypeImgAttrs] }) },
  integrations: [
    sitemap({
      filter: (page) => !NOINDEX_PATHS.some((p) => new URL(page).pathname === p),
      serialize: (item) => ({ ...item, url: item.url.replace(/\.html\/$/, '.html') }),
    }),
    flattenHtmlDirs(),
    // Content served as-is but kept in place (raw.githubusercontent feed URLs, p2 sites):
    // copied into dist/ after the build.
    copyStaticTrees(['about/podcasts', 'updates', 'updates_thycho', 'labs']),
  ],
});
