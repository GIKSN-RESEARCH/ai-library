import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { Paper, PaperOrder, Topics, paperSectionSchemas } from '../../../../schemas/paper';

const Sections = z.object(paperSectionSchemas).partial();
export const PaperRecord = Paper.safeExtend({ sections: Sections });

function read<Schema extends z.ZodType>(root: string, path: string, schema: Schema): z.output<Schema> {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(join(root, path), 'utf8'));
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error(`Invalid content/${path}: ${error.message}`);
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') throw new Error(`Missing content/${path}`);
    throw error;
  }

  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues.map(({ path, message }) => `${path.join('.') || 'file'}: ${message}`);
    throw new Error(`Invalid content/${path}\n${issues.join('\n')}`);
  }
  return result.data;
}

export function readLibrary(root: string) {
  const topics = read(root, 'topics.json', Topics);
  const slugs = read(root, 'order.json', PaperOrder);
  const listed = new Set(slugs);
  const topicCodes = new Set(topics.map((topic) => topic.code));
  const paperCodes = new Set<string>();
  const sectionFiles = new Set(['paper.json', ...Object.keys(paperSectionSchemas).map((key) => `${key}.json`)]);

  for (const entry of readdirSync(join(root, 'papers'), { withFileTypes: true })) {
    if (entry.isDirectory() && !listed.has(entry.name)) {
      throw new Error(`Add ${entry.name} to content/order.json for content/papers/${entry.name}`);
    }
  }

  const papers = slugs.map((slug) => {
    const directory = `papers/${slug}`;
    const path = `${directory}/paper.json`;
    const paper = read(root, path, Paper);
    if (paper.slug !== slug) throw new Error(`Invalid content/${path}: slug must be ${slug}`);
    if (!topicCodes.has(paper.topic)) throw new Error(`Invalid content/${path}: topic ${paper.topic} is missing from content/topics.json`);
    if (paperCodes.has(paper.code)) throw new Error(`Invalid content/${path}: duplicate paper code ${paper.code}`);
    paperCodes.add(paper.code);

    const files = new Set(readdirSync(join(root, directory)).filter((name) => name.endsWith('.json')));
    for (const file of files) {
      if (!sectionFiles.has(file)) throw new Error(`Unknown paper data file content/${directory}/${file}`);
    }

    const sections = Sections.parse(Object.fromEntries(Object.entries(paperSectionSchemas).flatMap(([key, schema]) => {
      const file = `${key}.json`;
      if (!files.has(file) && paper.status === 'in-the-works') return [];
      return [[key, read(root, `${directory}/${file}`, schema)]];
    })));

    if (paper.status === 'published' && paper.length) {
      const [minutes, seconds] = paper.length.split(':').map(Number);
      const duration = minutes * 60 + seconds;
      const lastChapter = sections.chapters?.at(-1);
      const lastCue = sections.transcript?.at(-1);

      if (lastChapter && lastChapter.start >= duration) {
        throw new Error(`Invalid content/${directory}/chapters.json: chapters must start before the film ends`);
      }
      if (!lastCue || lastCue.t >= duration) {
        throw new Error(`Invalid content/${directory}/transcript.json: the last cue must start before the film ends`);
      }
    }

    return { id: slug, ...paper, sections };
  });

  return {
    papers,
    topics: topics.map((topic, position) => ({ id: topic.code, ...topic, position })),
    order: [{ id: 'index', slugs }],
  };
}
