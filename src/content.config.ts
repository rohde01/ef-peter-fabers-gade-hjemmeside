import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// En knap under et svar. Mail og opkald peger på et id i kontakter.yaml, så hver adresse og hvert nummer kun står ét sted.
const action = z
  .object({
    label: z.string(),
    ghost: z.boolean().default(false),
    mail: z.array(reference('kontakter')).optional(),
    subject: z.string().optional(),
    call: reference('kontakter').optional(),
    url: z.url().optional(),
  })
  .refine((a) => [a.mail, a.call, a.url].filter(Boolean).length === 1, {
    message: 'En knap skal have præcis én af mail, call eller url',
  });

// Et svar, der kan foldes ud. Brødteksten er Markdown, og tip vises som en farvet boks under den.
const answer = z.object({
  title: z.string(),
  keywords: z.array(z.string()).default([]),
  tip: z.string().optional(),
  actions: z.array(action).default([]),
});

// Én fil pr. punkt. Tallet foran filnavnet bestemmer rækkefølgen og indgår ikke i id'et, så 2-ejendomsservice.yaml hedder ejendomsservice.
const numbered = (dir: string, pattern: string) =>
  glob({
    pattern,
    base: `./src/content/${dir}`,
    generateId: ({ entry }) => entry.replace(/^\d+-/, '').replace(/\.\w+$/, ''),
  });

const hjaelp = defineCollection({
  loader: numbered('hjaelp', '*.md'),
  schema: answer,
});

const husorden = defineCollection({
  loader: numbered('husorden', '*.md'),
  schema: answer,
});

const kontakter = defineCollection({
  loader: numbered('kontakter', '*.yaml'),
  schema: z.object({
    tag: z.string(),
    name: z.string(),
    text: z.string(),
    email: z.email().optional(),
    showEmail: z.boolean().default(false),
    phone: z.string().optional(),
    web: z.url().optional(),
  }),
});

const steder = defineCollection({
  loader: file('src/content/steder.yaml'),
  schema: z.object({
    name: z.string(),
    text: z.string(),
    icon: z.string(),
    lat: z.number(),
    lon: z.number(),
    home: z.boolean().default(false),
  }),
});

export const collections = { hjaelp, husorden, kontakter, steder };
