import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import sanitizeHtml from 'sanitize-html';
import { getPosts } from '../lib/posts';
import { TOPICS } from '../lib/topics';

const FEED_LIMIT = 10;
const ALLOWED_TAGS = [...sanitizeHtml.defaults.allowedTags, 'img', 'h1', 'h2', 'h3', 'h4', 'figure', 'figcaption', 'details', 'summary'];

// Same URL as the Jekyll feed (/atom.xml); RSS 2.0 format, with the full article text.
export async function GET(context: APIContext) {
  const site = context.site!;
  const processor = await createMarkdownProcessor();
  const absolute = (value: string) => new URL(value, site).href;

  const posts = (await getPosts()).slice(0, FEED_LIMIT);
  const items = await Promise.all(
    posts.map(async (p) => {
      const { code } = await processor.render(p.body ?? '');
      return {
        title: p.data.title,
        pubDate: p.date,
        description: p.data.description,
        link: p.url,
        categories: p.data.topics.map((slug) => TOPICS[slug].label),
        content: sanitizeHtml(code, {
          allowedTags: ALLOWED_TAGS,
          allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'width', 'height'] },
          // Feed readers have no base URL: make local links and images absolute.
          transformTags: {
            a: (tag, attribs) => ({ tagName: tag, attribs: { ...attribs, ...(attribs.href?.startsWith('/') ? { href: absolute(attribs.href) } : {}) } }),
            img: (tag, attribs) => ({ tagName: tag, attribs: { ...attribs, ...(attribs.src?.startsWith('/') ? { src: absolute(attribs.src) } : {}) } }),
          },
        }),
      };
    }),
  );

  return rss({
    title: 'Youssef El Jaoujat',
    description: 'Architecture notes by Youssef El Jaoujat on e-commerce platforms, integration and reliability',
    site,
    items,
  });
}
