const giksnUrl = 'https://www.giksn.com';
const githubRepo = 'GIKSN-RESEARCH/ai-library';
const requestCategory = 'paper-requests';

export const siteConfig = {
  name: 'AI Library',
  url: 'https://library.giksn.com',
  description: 'A GIKSN Research project. AI research papers explained as short animated films.',
  projectLabel: 'A GIKSN Research project',
  featuredSlug: 'dropout',
  githubRepo,
  requestCategory,
  urls: {
    home: '/',
    papers: '/papers/',
    rss: '/rss.xml',
    requests: `https://github.com/${githubRepo}/discussions/categories/${requestCategory}`,
    giksn: giksnUrl,
    about: `${giksnUrl}/about`,
    privacy: `${giksnUrl}/privacy`,
    terms: `${giksnUrl}/terms`,
  },
} as const;
