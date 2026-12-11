// The contract between content and code. Astro content collections and the films package both import these.
// Every file in content/papers/<slug>/ must validate, or the build fails.
import { z } from 'zod';

const noEmDash = (s: string) => !/[\u2014]/.test(s) && !/\s\u2013\s/.test(s);
const Text = z.string().min(1).refine(noEmDash, 'No em dashes or spaced en dashes in copy');

export const TopicCode = z.enum(['TR', 'TF', 'EF', 'FT', 'RE', 'VI', 'GE']);

export const Topic = z.object({
  code: TopicCode,
  name: Text,
});
export const Topics = z.array(Topic).refine(
  (topics) => new Set(topics.map((topic) => topic.code)).size === topics.length,
  'Topic codes must be unique',
);

const PaperSlug = z.string().regex(/^[a-z0-9-]+$/);
export const PaperOrder = z.array(PaperSlug).refine(
  (slugs) => new Set(slugs).size === slugs.length,
  'Paper slugs in the order must be unique',
);

export const Param = z.object({
  id: z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/),
  label: Text,                       // "Drop probability"
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  default: z.number(),
  affects: z.array(Text).min(1),     // chapter titles this parameter changes
  hint: Text,                        // shown under the slider
});

export const Correction = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  text: Text,
  issue: z.url().optional(),
});

export const Paper = z
  .object({
    slug: PaperSlug,
    code: z.string().regex(/^(TR|TF|EF|FT|RE|VI|GE)-\d{3}$/), // permanent, never recomputed
    topic: TopicCode,
    title: Text,                     // full title as printed
    shortTitle: Text,                // "Dropout", "LoRA"
    authors: z.array(Text).min(1),   // in the paper's order
    year: z.number().int().min(1950).max(2100),
    arxiv: z.object({
      id: z.string().regex(/^\d{4}\.\d{4,5}$|^[a-z-]+\/\d{7}$/),
      version: z.string().regex(/^v\d+$/).optional(), // the version the data was checked against
    }).optional(),
    paperUrl: z.url().optional(), // publisher page when there is no arXiv version
    summary: Text,                   // one sentence for lists and meta description
    status: z.enum(['in-the-works', 'published']),
    discussionUrl: z.url().optional(), // the GitHub request, if there is one
    // published papers only
    published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    length: z.string().regex(/^\d+:[0-5]\d$/, 'Film length must use m:ss').optional(),
    headline: Text.optional(),       // "Dropout: switching off half the network to stop overfitting"
    dek: Text.optional(),            // two or three sentences for the featured slot and RSS
    params: z.array(Param).optional(),
    footnote: Text.optional(),       // what is redrawn, what is schematic
    corrections: z.array(Correction).default([]),
  })
  .superRefine((p, ctx) => {
    if (p.status === 'published') {
      for (const k of ['published', 'length', 'headline', 'dek', 'footnote'] as const) {
        if (!p[k]) ctx.addIssue({ code: 'custom', path: [k], message: `${k} is required for published papers` });
      }
    }
    if (!p.code.startsWith(p.topic + '-')) {
      ctx.addIssue({ code: 'custom', path: ['code'], message: 'code must start with the topic code' });
    }
    if (!p.arxiv && !p.paperUrl) {
      ctx.addIssue({ code: 'custom', path: ['arxiv'], message: 'Add an arXiv ID or a publisher URL' });
    }
  });

export const Overview = z.object({
  paragraphs: z.array(Text).min(1).max(3),
  claims: z.array(Text).min(1),
  shows: z.array(Text).min(1),
});

export const Chapter = z.object({
  title: Text,
  start: z.number().min(0),          // seconds, set from the narration audio
  source: Text,                      // where in the paper this chapter comes from
});
export const Chapters = z.array(Chapter).min(1).refine(
  (cs) => cs[0].start === 0 && cs.every((c, i) => i === 0 || c.start > cs[i - 1].start),
  'Chapters must start at 0 and increase',
);

export const Cue = z.object({
  t: z.number().min(0),              // seconds
  text: Text,
});
export const Transcript = z.array(Cue).refine(
  (cs) => cs.every((c, i) => i === 0 || c.t > cs[i - 1].t),
  'Cue times must increase',
);

export const Equations = z.object({
  lead: Text,
  items: z.array(
    z.object({
      heading: Text,
      tex: z.string().min(1),        // KaTeX source
      explanation: Text,
      source: Text,                  // "Appendix A.1"
      notation: z.enum(['paper', 'ours']),
      check: z.literal(true).optional(), // must be removed before publishing
    }),
  ),
});

export const Results = z.object({
  lead: Text,
  rows: z.array(
    z.object({
      dataset: Text,
      setting: Text,
      value: Text,                   // exactly as printed, e.g. "22.7% vs 19.7%"
      where: Text,
      check: z.literal(true).optional(),
    }),
  ),
});

export const Figures = z.array(
  z.object({
    label: Text,                     // "Fig. 1"
    title: Text,                     // "MNIST error by architecture"
    treatment: z.enum(['redrawn', 'partly-redrawn', 'described', 'not-reproduced', 'shown-open-licence']),
    note: Text,
  }),
);

export const Terms = z.array(z.object({ term: Text, definition: Text }));

export const Notes = z.object({
  lead: Text,
  items: z.array(z.object({ title: Text, text: Text })),
});

export const paperSectionSchemas = {
  overview: Overview,
  chapters: Chapters,
  transcript: Transcript,
  equations: Equations,
  results: Results,
  figures: Figures,
  terms: Terms,
  notes: Notes,
};

export type PaperT = z.infer<typeof Paper>;
