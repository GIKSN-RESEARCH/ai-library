const giksnUrl = 'https://www.giksn.com';
const githubRepo = 'GIKSN-RESEARCH/ai-library';
const requestCategory = 'paper-requests';
const githubUrl = `https://github.com/${githubRepo}`;
const requestsUrl = `${githubUrl}/discussions/categories/${requestCategory}`;
const topRequests = new URLSearchParams({ discussions_q: `is:open category:${requestCategory} sort:top` });

export const siteConfig = {
  name: 'AI Library',
  url: 'https://library.giksn.com',
  description: 'A GIKSN Research project. AI research papers explained as short animated films.',
  tagline: 'AI research, explained as short animated films. Starting with the papers: the problem, the method, the maths and the results.',
  projectLabel: 'A GIKSN Research project',
  featuredSlug: 'dropout',
  githubRepo,
  requestCategory,
  urls: {
    home: '/',
    papers: '/papers/',
    rss: '/rss.xml',
    requests: requestsUrl,
    newRequest: `${githubUrl}/discussions/new?category=${requestCategory}`,
    reportError: `${githubUrl}/issues/new`,
    mostRequested: `${requestsUrl}?${topRequests}`,
    giksn: giksnUrl,
    about: `${giksnUrl}/about`,
    privacy: `${giksnUrl}/privacy`,
    terms: `${giksnUrl}/terms`,
  },
} as const;
