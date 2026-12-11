import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { siteConfig } from './site.config.ts';

export default defineConfig({
  site: siteConfig.url,
  output: 'static',
  integrations: [react(), sitemap()],
});
