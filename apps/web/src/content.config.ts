import { fileURLToPath } from 'node:url';
import { defineCollection } from 'astro:content';
import type { Loader } from 'astro/loaders';
import { z } from 'zod';
import { PaperOrder, Topic } from '../../../schemas/paper';
import { PaperRecord, readLibrary } from './lib/library';

function libraryLoader(collection: keyof ReturnType<typeof readLibrary>): Loader {
  let stopWatching: (() => void) | undefined;

  return {
    name: `ai-library-${collection}`,
    async load({ config, store, parseData, watcher, logger }) {
      stopWatching?.();
      const directory = fileURLToPath(new URL('../../content/', config.root));

      async function sync() {
        const entries = await Promise.all(readLibrary(directory)[collection].map(async ({ id, ...data }) => ({
          id,
          data: await parseData({ id, data }),
        })));

        store.clear();
        for (const entry of entries) store.set(entry);
      }

      await sync();
      if (!watcher) return;

      let pending = Promise.resolve();
      const change = (_event: string, path: string) => {
        if (!path.startsWith(directory) || !path.endsWith('.json')) return;
        pending = pending.then(sync).catch((error: unknown) => {
          logger.error(error instanceof Error ? error.message : String(error));
        });
      };
      watcher.add(directory);
      watcher.on('all', change);
      stopWatching = () => { watcher.off('all', change); };
    },
  };
}

export const collections = {
  papers: defineCollection({ loader: libraryLoader('papers'), schema: PaperRecord }),
  topics: defineCollection({
    loader: libraryLoader('topics'),
    schema: Topic.extend({ position: z.number().int().nonnegative() }),
  }),
  order: defineCollection({ loader: libraryLoader('order'), schema: z.object({ slugs: PaperOrder }) }),
};
