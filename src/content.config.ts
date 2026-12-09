import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { normalizePath } from './lib/paths';

/**
 * Posts and workshops: `content/posts/<slug>/index.md` (docs/features/SITE.md). `_drafts/` is only a folder:
 * `status` alone decides (Gatsby published an active entry inside `_drafts/` too).
 */
const posts = defineCollection({
  loader: glob({ base: './content/posts', pattern: '**/index.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    /** Set when a published post is revised: dateModified, article:modified_time, sitemap lastmod. */
    updated: z.coerce.date().optional(),
    path: z.string().transform(normalizePath),
    status: z.enum(['active', 'draft']).default('draft'),
    category: z.enum(['post', 'workshop']).default('post'),
    lang: z.string().default('en'),
    tags: z.array(z.string()).default([]),
    redirect_from: z.array(z.string()).default([]),
  }),
});

export const collections = { posts };
