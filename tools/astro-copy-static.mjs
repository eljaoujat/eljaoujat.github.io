import { cp, access, readdir, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/**
 * Astro integration: copy repo directories (kept in place on purpose) into the
 * build output, so they stay published at the same URLs as with Jekyll.
 * In `astro dev`, they are served by a tiny middleware.
 */
export function copyStaticTrees(dirs) {
  return {
    name: 'copy-static-trees',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir);
        for (const d of dirs) {
          const src = path.resolve(d);
          await access(src); // fail loudly if a tree disappears
          await cp(src, path.join(out, d), { recursive: true });
        }
      },
    },
  };
}

/**
 * Astro integration: Jekyll permalinks end with ".html" (/2015/04/24/slug.html).
 * Astro's "directory" format would emit slug.html/index.html (which GitHub Pages
 * answers with a redirect to slug.html/). Flatten them to real slug.html files.
 */
export function flattenHtmlDirs() {
  return {
    name: 'flatten-html-dirs',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const walk = async (d) => {
          for (const e of await readdir(d, { withFileTypes: true })) {
            if (!e.isDirectory()) continue;
            const p = path.join(d, e.name);
            if (e.name.endsWith('.html') && (await exists(path.join(p, 'index.html')))) {
              const tmp = `${p}.tmp`;
              await rename(path.join(p, 'index.html'), tmp);
              await rm(p, { recursive: true });
              await rename(tmp, p);
            } else {
              await walk(p);
            }
          }
        };
        await walk(fileURLToPath(dir));
      },
    },
  };
}

const exists = (p) => access(p).then(() => true, () => false);
