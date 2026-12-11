import type { CollectionEntry } from 'astro:content';
import { siteConfig } from '../../site.config';

export function paperHref(slug: string) {
  return `${siteConfig.urls.papers}${slug}/`;
}

export function authorByline(authors: string[]) {
  const surname = authors[0].trim().split(/\s+/).at(-1) ?? authors[0];
  return authors.length > 1 ? `${surname} et al.` : surname;
}

export function paperSource({ arxiv, paperUrl }: CollectionEntry<'papers'>['data']) {
  return arxiv ? `https://arxiv.org/abs/${arxiv.id}` : paperUrl;
}

export function reportErrorHref(slug: string) {
  const params = new URLSearchParams({ template: 'report-error.yml', paper: slug });
  return `${siteConfig.urls.reportError}?${params}`;
}
