import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'> & {
  date: Date;
  slug: string;
  url: string; // Jekyll-compatible permalink: /YYYY/MM/DD/slug.html
};

const FILENAME = /^(\d{4})-(\d{2})-(\d{2})-(.+)$/;

function toPost(entry: CollectionEntry<'posts'>): Post {
  const match = FILENAME.exec(entry.id);
  if (!match) {
    throw new Error(`Post "${entry.id}" must be named YYYY-MM-DD-slug.md`);
  }
  const [, y, m, d, slug] = match;
  return { ...entry, slug, date: new Date(`${y}-${m}-${d}T00:00:00Z`), url: `/${y}/${m}/${d}/${slug}.html` };
}

/** All published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const entries = await getCollection('posts', ({ data }) => !data.draft);
  return entries.map(toPost).sort((a, b) => b.date.getTime() - a.date.getTime());
}
