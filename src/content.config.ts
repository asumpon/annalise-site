import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Every essay, note and project is a Markdown file. Add a file, get a page.
const base = z.object({
  title: z.string(),
  eyebrow: z.string(),
  year: z.number(),
  dek: z.string(),
  // Lower numbers appear first on the homepage and in the Journal.
  order: z.number().default(99),
  draft: z.boolean().default(false),
});

const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/journal' }),
  schema: base.extend({ kind: z.enum(['Essay', 'Note']) }),
});

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: base,
});

export const collections = { journal, work };
