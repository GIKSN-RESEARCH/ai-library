#!/usr/bin/env node
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { siteConfig } from '../apps/web/site.config.ts';

const directory = new URL('../apps/web/src/data/', import.meta.url);
const output = new URL('requests.json', directory);

const categoryQuery = `
  query PaperRequestCategory($owner: String!, $name: String!, $slug: String!) {
    repository(owner: $owner, name: $name) {
      discussionCategory(slug: $slug) { id }
    }
  }
`;

const requestsQuery = `
  query PaperRequests($owner: String!, $name: String!, $categoryId: ID!, $after: String) {
    repository(owner: $owner, name: $name) {
      discussions(first: 100, after: $after, categoryId: $categoryId, states: [OPEN],
        answered: false, orderBy: { field: CREATED_AT, direction: DESC }) {
        nodes { title url upvoteCount }
        pageInfo { hasNextPage endCursor }
      }
    }
  }
`;

async function github(token, query, variables) {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'ai-library-build',
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error('GitHub returned an HTTP error');
  const { data, errors } = await response.json();
  if (!data || errors?.length) throw new Error('GitHub returned a GraphQL error');
  return data;
}

async function fetchRequests(token) {
  const [owner, name] = (process.env.GITHUB_REPO || siteConfig.githubRepo).split('/');
  const slug = (process.env.REQUEST_CATEGORY || siteConfig.requestCategory).trim().toLowerCase().replace(/\s+/g, '-');
  const { repository } = await github(token, categoryQuery, { owner, name, slug });
  const categoryId = repository?.discussionCategory?.id;
  if (!categoryId) throw new Error('Paper requests category unavailable');

  const requests = [];
  let after = null;
  while (true) {
    const { repository } = await github(token, requestsQuery, { owner, name, categoryId, after });
    const page = repository?.discussions;
    if (!page) throw new Error('Paper requests unavailable');
    requests.push(...page.nodes.filter(Boolean));
    const { hasNextPage, endCursor } = page.pageInfo;
    if (!hasNextPage) break;
    if (!endCursor || endCursor === after) throw new Error('Discussion cursor did not advance');
    after = endCursor;
  }

  return requests.sort((a, b) => b.upvoteCount - a.upvoteCount).slice(0, 5)
    .map(({ title, url, upvoteCount }) => ({ title, url, votes: upvoteCount }));
}

const token = process.env.GITHUB_TOKEN?.trim();
let requests = [];
let status = 'GITHUB_TOKEN is unset. Wrote an empty list.';
if (token) {
  try {
    requests = await fetchRequests(token);
    status = `Wrote ${requests.length} paper requests.`;
  } catch {
    status = 'GitHub requests are unavailable. Wrote an empty list.';
  }
}

mkdirSync(directory, { recursive: true });
const temporary = new URL(`requests-${process.pid}.tmp`, directory);
try {
  writeFileSync(temporary, JSON.stringify(requests, null, 2) + '\n');
  renameSync(temporary, output);
} finally {
  rmSync(temporary, { force: true });
}
console.log('fetch-requests: ' + status);
