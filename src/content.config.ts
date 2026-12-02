import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { TOPIC_SLUGS } from './lib/topics';

const posts = defineCollection({
  // Files keep the Jekyll naming: YYYY-MM-DD-slug.md
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    // Full <title> for search results (aim for <= 60 chars). Defaults to "<title> — <site>".
    seo_title: z.string().optional(),
    description: z.string().optional(),
    og_image_url: z.string().optional(),
    lang: z.enum(['EN', 'FR']).default('EN'),
    // Clickable topics: must be keys of src/lib/topics.ts
    topics: z.array(z.enum(TOPIC_SLUGS)).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
