import type { APIRoute } from 'astro';
import { renderVtt } from '@ai-library/films/captions';
import { getCatalogue } from '../../../lib/catalogue';
import { parseDuration } from '../../../lib/paper-time';

export async function getStaticPaths() {
  const { films } = await getCatalogue();
  return films.flatMap(({ id, data }) => {
    const cues = data.sections.transcript;
    if (!cues?.length || !data.length) return [];
    return [{ params: { slug: id }, props: { vtt: renderVtt(cues, parseDuration(data.length)) } }];
  });
}

export const GET: APIRoute = ({ props }) => new Response(props.vtt, {
  headers: { 'Content-Type': 'text/vtt; charset=utf-8' },
});
