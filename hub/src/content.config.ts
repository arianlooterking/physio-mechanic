import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Journal notes live in src/content/journal/<slug>/<lang>.md, one file per language.
 * A note appears in a language only if that language's file exists.
 */
const journal = defineCollection({
  loader: glob({ pattern: '*/{fa,tr,en}.md', base: './src/content/journal' }),
  schema: z.object({
    title: z.string().min(3),
    summary: z.string().min(10),
    date: z.coerce.date(),
    /** 'leila' for Dr. Pourzebarjad's own writing, 'site' for notes about the site itself. */
    author: z.enum(['leila', 'site']),
    draft: z.boolean().default(false),
  }),
});

export const collections = { journal };
