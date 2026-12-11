#!/usr/bin/env node
// Writes apps/web/src/data/requests.json with the top paper requests from GitHub Discussions.
// Needs GITHUB_TOKEN (fine-grained, read-only, public repo) plus GITHUB_REPO=owner/name and
// REQUEST_CATEGORY (the discussion category name). Never fails the build: without a token it writes [].
import { writeFileSync, mkdirSync } from 'node:fs';
const out = 'apps/web/src/data/requests.json';
mkdirSync('apps/web/src/data', { recursive: true });
const done = (list, note) => { writeFileSync(out, JSON.stringify(list, null, 2) + '\n'); console.log(note); process.exit(0); };
const { GITHUB_TOKEN: token, GITHUB_REPO: repo, REQUEST_CATEGORY: category = 'Paper requests' } = process.env;
if (!token || !repo) done([], 'fetch-requests: no GITHUB_TOKEN or GITHUB_REPO, wrote an empty list');
const [owner, name] = repo.split('/');
const query = `query($owner:String!,$name:String!){repository(owner:$owner,name:$name){discussions(first:100,orderBy:{field:CREATED_AT,direction:DESC}){nodes{title url upvoteCount closed answerChosenAt category{name}}}}}`;
try {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'ai-library-build' },
    body: JSON.stringify({ query, variables: { owner, name } }),
  });
  const json = await res.json();
  const nodes = json?.data?.repository?.discussions?.nodes ?? [];
  const top = nodes
    .filter((d) => d.category?.name === category && !d.closed && !d.answerChosenAt)
    .sort((a, b) => b.upvoteCount - a.upvoteCount)
    .slice(0, 10)
    .map(({ title, url, upvoteCount }) => ({ title, url, votes: upvoteCount }));
  done(top, `fetch-requests: wrote ${top.length} requests`);
} catch (e) {
  done([], `fetch-requests: request failed (${e.message}), wrote an empty list`);
}
