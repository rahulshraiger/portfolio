// Builds the site with placeholders and draft projects visible.
// Use this for review links only, never for the live production site.
import { build } from 'astro';

process.env.PORTFOLIO_PREVIEW = 'true';
await build({});
