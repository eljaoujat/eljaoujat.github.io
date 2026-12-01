import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';

// Same URL as the Jekyll feed (/atom.xml); RSS 2.0 format.
export async function GET(context: APIContext) {
  const posts = (await getPosts()).slice(0, 10);
  return rss({
    title: 'Youssef El Jaoujat',
    description: 'Architecture notes by Youssef El Jaoujat',
    site: context.site!,
    items: posts.map((p) => ({ title: p.data.title, pubDate: p.date, description: p.data.description, link: p.url })),
  });
}
