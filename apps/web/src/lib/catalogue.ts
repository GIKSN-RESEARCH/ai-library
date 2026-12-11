import { getCollection, getEntries, getEntry } from 'astro:content';

export async function getCatalogue() {
  const [order, topicEntries] = await Promise.all([getEntry('order', 'index'), getCollection('topics')]);
  if (!order) throw new Error('The paper order could not be loaded');

  const papers = await getEntries(order.data.slugs.map((id) => ({ collection: 'papers', id })));
  const topics = topicEntries.map(({ data }) => data).sort((a, b) => a.position - b.position);
  const films = papers.filter(({ data }) => data.status === 'published')
    .sort((a, b) => (b.data.published ?? '').localeCompare(a.data.published ?? ''));

  return { papers, topics, films };
}
