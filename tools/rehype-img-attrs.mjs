import { readFileSync } from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

/**
 * Rehype plugin: for local images served from /public (src="/images/..."),
 * add width/height (reserves layout space, avoids CLS) and loading hints.
 * The first image of a document is the likely LCP element: it is loaded eagerly
 * with a high fetch priority; the others are lazy.
 */
export function rehypeImgAttrs() {
  return (tree) => {
    let first = true;
    const visit = (node) => {
      if (node.type === 'element' && node.tagName === 'img') {
        const src = node.properties?.src;
        if (typeof src === 'string' && src.startsWith('/')) {
          const file = path.join('public', src);
          try {
            const { width, height } = imageSize(readFileSync(file));
            node.properties.width = width;
            node.properties.height = height;
          } catch (err) {
            throw new Error(`rehype-img-attrs: cannot read image ${file}: ${err.message}`);
          }
        }
        if (first) {
          node.properties.loading = 'eager';
          node.properties.fetchpriority = 'high';
          first = false;
        } else {
          node.properties.loading = 'lazy';
        }
        node.properties.decoding = 'async';
      }
      (node.children ?? []).forEach(visit);
    };
    visit(tree);
  };
}
