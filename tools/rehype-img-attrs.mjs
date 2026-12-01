import { readFileSync } from 'node:fs';
import path from 'node:path';
import { imageSize } from 'image-size';

/**
 * Rehype plugin: for local images served from /public (src="/images/..."),
 * add width/height (reserves layout space, avoids CLS) and lazy loading.
 */
export function rehypeImgAttrs() {
  return (tree) => {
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
        node.properties.loading = 'lazy';
        node.properties.decoding = 'async';
      }
      (node.children ?? []).forEach(visit);
    };
    visit(tree);
  };
}
