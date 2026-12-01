import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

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
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
