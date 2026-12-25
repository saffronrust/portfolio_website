import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.string(),
    year: z.string(),
    order: z.number(),
    featured: z.boolean().default(true),
    repoUrl: z.string().url(),
    liveUrl: z.string().url().optional(),
    blogUrl: z.string().url().optional(),
    blogTitle: z.string().optional(),
    blogLabel: z.string().optional(),
    cliFile: z.string().optional(),
    icon: z
      .enum(['silicon', 'chip', 'sunrise', 'eye', 'alpha', 'net', 'sheet', 'housing', 'verity', 'wave', 'default'])
      .optional(),
    related: z.array(z.string()).default([]),
    tags: z.array(z.string()),
    highlights: z.array(z.string()).default([]),
  }),
});

export const collections = { projects };
