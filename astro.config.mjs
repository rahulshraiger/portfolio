import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import releaseGuard from './src/integrations/release-guard.mjs';

const preview = process.env.PORTFOLIO_PREVIEW === 'true';

export default defineConfig({
  site: 'https://rahul-shraiger.pages.dev',
  integrations: [
    sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/design-lab') }),
    releaseGuard({ preview }),
  ],
  image: {
    // Responsive images are generated at build time, so nothing heavy is served.
    layout: 'constrained',
  },
});
