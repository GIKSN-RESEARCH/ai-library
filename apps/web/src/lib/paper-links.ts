import { siteConfig } from '../../site.config';

export function paperHref(slug: string) {
  return `${siteConfig.urls.papers}${slug}/`;
}

export function authorByline(authors: string[]) {
  const surname = authors[0].trim().split(/\s+/).at(-1) ?? authors[0];
  return authors.length > 1 ? `${surname} et al.` : surname;
}
