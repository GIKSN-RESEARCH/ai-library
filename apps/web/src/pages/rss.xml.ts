import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { siteConfig } from '../../site.config';
import { getCatalogue } from '../lib/catalogue';
import { paperHref } from '../lib/paper-links';

export const GET: APIRoute = async () => {
  const { films } = await getCatalogue();
  const feedUrl = new URL(siteConfig.urls.rss, siteConfig.url);

  return rss({
    title: siteConfig.name,
    description: siteConfig.tagline,
    site: siteConfig.url,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en-gb</language><atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />`,
    items: films.map(({ id, data }) => {
      const prefix = `${data.shortTitle}:`;
      const headline = data.headline ?? data.title;

      return {
        title: headline.startsWith(prefix) ? headline : `${prefix} ${headline}`,
        link: paperHref(id),
        description: data.dek ?? data.summary,
        pubDate: data.published ? new Date(data.published) : undefined,
      };
    }),
  });
};
