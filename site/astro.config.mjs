// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://nha6ki.github.io',
  redirects: {
    '/projects/nitaoto/evaluation/': '/projects/nitaoto/',
    '/projects/nitaoto/technical/': '/projects/nitaoto/#how-nitaoto-finds-similar-sounds',
  },
  integrations: [sitemap()],
});
