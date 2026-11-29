import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Evidence status for every image:
 * - original: Rahul's own original work
 * - approved-public: a public example cleared for display
 * - anonymised: client details removed
 * - placeholder: awaiting upload; never ships to production
 */
const assetStatus = z.enum(['original', 'approved-public', 'anonymised', 'placeholder']);
const shape = z.enum(['phone', 'wide', 'tall', 'square', 'spread']);

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/projects' }),
  schema: ({ image }) => {
    const asset = z
      .object({
        label: z.string(), // what this image shows, in plain words
        status: assetStatus,
        shape: shape.default('wide'),
        src: image().optional(),
        alt: z.string().optional(),
        caption: z.string().optional(),
        captured: z.string().optional(), // e.g. "Nov 2026" for live storefront captures
      })
      .refine((a) => a.status === 'placeholder' || (a.src && a.alt), {
        message: 'Real images need both src and alt text. Use status: placeholder until uploaded.',
      });

    const block = z.discriminatedUnion('type', [
      z.object({ type: z.literal('prose'), heading: z.string(), paragraphs: z.array(z.string()) }),
      z.object({ type: z.literal('list'), heading: z.string(), intro: z.string().optional(), items: z.array(z.string()) }),
      z.object({ type: z.literal('phones'), heading: z.string().optional(), items: z.array(asset) }),
      z.object({ type: z.literal('wide'), asset }),
      z.object({ type: z.literal('pair'), items: z.array(asset).length(2) }),
      z.object({ type: z.literal('spreads'), heading: z.string().optional(), items: z.array(asset) }),
      z.object({
        type: z.literal('paths'),
        heading: z.string(),
        paths: z.array(z.object({ name: z.string(), text: z.string().optional(), items: z.array(asset) })),
      }),
      z.object({
        type: z.literal('sequence'),
        heading: z.string(),
        steps: z.array(z.object({ title: z.string(), text: z.string().optional() })),
      }),
      z.object({
        type: z.literal('note'),
        heading: z.string(),
        team: z.string(), // what the team delivered
        mine: z.string(), // what Rahul personally did
      }),
      z.object({
        type: z.literal('storefronts'),
        heading: z.string().optional(),
      }),
      z.object({
        type: z.literal('journey'),
        heading: z.string(),
        intro: z.string().optional(),
        // owner stays empty until responsibilities are mapped; no markers show until then.
        steps: z.array(z.object({ title: z.string(), text: z.string().optional(), owner: z.enum(['me', 'team', 'shared']).optional() })),
      }),
      z.object({
        type: z.literal('chart'),
        heading: z.string(),
        // locked: figures withheld until publication is approved. Shows the panel, never the numbers.
        status: z.enum(['locked', 'published']).default('locked'),
        kind: z.enum(['bars', 'line', 'table']).default('bars'),
        caption: z.string().optional(),
      }),
      z.object({
        type: z.literal('outcome'),
        heading: z.string().default('Outcome'),
        // Every figure needs a source. Unverified figures do not belong here.
        items: z.array(z.object({ figure: z.string(), label: z.string(), source: z.string().min(3) })),
      }),
    ]);

    return z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      // Hand-set line breaks, marked with |. Separate versions for desktop and phones.
      titleBreaks: z.object({ desktop: z.string().optional(), mobile: z.string().optional() }).optional(),
      summary: z.string(),
      chapter: z.number().int().min(1).max(4),
      // Visual weight on the Work grid: flagship > major > standard > brief.
      weight: z.enum(['flagship', 'major', 'standard', 'brief']).default('standard'),
      template: z.enum(['showcase', 'product', 'journey', 'data', 'campaign', 'brief']),
      // Project colour: manual colours or hue win; otherwise extracted from extractFrom; otherwise the chapter hue.
      palette: z.object({ deep: z.string(), accent: z.string(), paper: z.string(), hue: z.number() }).partial().optional(),
      extractFrom: z.string().optional(),
      // What the company or product provides, so credit is always clear.
      companyProvides: z.array(z.string()).default([]),
      // draft: visible in preview only. approved: eligible for release.
      status: z.enum(['draft', 'approved']).default('draft'),
      // pending: permission not yet confirmed. Blocks release.
      visibility: z.enum(['pending', 'public', 'cleared', 'anonymised']).default('pending'),
      featured: z.number().optional(), // homepage order
      order: z.number().default(99),
      year: z.string(),
      roles: z.array(z.object({ title: z.string(), period: z.string() })),
      organisation: z.string(),
      team: z.string().optional(),
      categories: z.array(z.enum(['storefronts', 'events', 'real-estate', 'guides', 'campaigns', 'product', 'customer-experience', 'growth'])),
      disciplines: z.array(z.enum(['customer-marketing', 'creator-commerce', 'platform-experience'])),
      cover: asset.optional(),
      secondary: asset.optional(),
      myContribution: z.array(z.string()).default([]),
      teamDelivered: z.array(z.string()).default([]),
      blocks: z.array(block).default([]),
      // Open questions for Rahul. Shown in preview only; any remaining item blocks release.
      todo: z.array(z.string()).default([]),
    });
  },
});

/**
 * Storefront library: one entry per storefront, in src/content/storefronts.yaml.
 * Fill it in gradually. Placeholders and uncleared entries never reach production.
 */
const storefronts = defineCollection({
  loader: file('src/content/storefronts.yaml'),
  schema: ({ image }) =>
    z
      .object({
        label: z.string(), // your own reference, and the placeholder caption
        name: z.string().optional(), // creator or business name, shown publicly
        category: z.enum(['influencer', 'creator', 'actor', 'celebrity', 'podcaster', 'author', 'real-estate', 'gamer', 'business', 'other']),
        niche: z.string(),
        // Every storefront is built from scratch unless a genuinely different kind of work is added later.
        work: z.enum(['built-from-scratch']).default('built-from-scratch'),
        laterWork: z.string().optional(), // e.g. "Later revisions and updates"
        url: z.string().url().optional(),
        status: assetStatus,
        cleared: z.boolean().default(false),
        featured: z.boolean().default(false), // homepage rail and flagship strip
        showcase: z.boolean().default(false), // large desktop + phone composition on the storefront page
        order: z.number().default(99),
        palette: z.object({ deep: z.string(), accent: z.string(), paper: z.string(), hue: z.number() }).partial().optional(),
        extractFrom: z.string().optional(),
        captured: z.string().optional(),
        views: z.array(z.object({
          view: z.string(), // links, feed, shop...
          device: z.enum(['desktop', 'mobile']),
          image: image(),
          alt: z.string(),
        })).default([]),
        note: z.string().optional(), // private, never displayed
      })
      .refine((s) => s.status === 'placeholder' || s.views.length > 0, {
        message: 'Real storefronts need at least one view. Use status: placeholder until uploaded.',
      }),
});

/** Creative archive: one entry per piece, in src/content/archive.yaml. */
const archive = defineCollection({
  loader: file('src/content/archive.yaml'),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        type: z.enum(['behance', 'social', 'event', 'carousel', 'branding', 'video', 'other']),
        client: z.string().optional(),
        clientNamed: z.boolean().default(false),
        year: z.string().optional(),
        role: z.string().optional(), // what you did: design, copy, concept...
        shape: shape.default('square'),
        status: assetStatus,
        cleared: z.boolean().default(false),
        homepage: z.boolean().default(false),
        order: z.number().default(99),
        image: image().optional(),
        alt: z.string().optional(),
        link: z.string().url().optional(), // e.g. the Behance project
        note: z.string().optional(),
      })
      .refine((a) => a.status === 'placeholder' || (a.image && a.alt), {
        message: 'Real archive pieces need image and alt. Use status: placeholder until uploaded.',
      }),
});

/**
 * Design lab storefronts (prototype only, /design-lab). Separate from the live
 * storefront library so the prototype can't change the existing pages.
 * Each storefront can have several views (links, feed, shop...) per device.
 */
const labStorefronts = defineCollection({
  loader: file('src/content/lab-storefronts.yaml'),
  schema: ({ image }) =>
    z.object({
      label: z.string(),
      category: z.enum(['creator', 'realtor', 'podcaster', 'influencer', 'business', 'other']),
      niche: z.string(),
      work: z.enum(['built', 'optimised', 'built-and-optimised']),
      summary: z.string().optional(),
      client: z.string().optional(),
      clientNamed: z.boolean().default(false),
      status: assetStatus,
      cleared: z.boolean().default(false),
      featured: z.boolean().default(false),
      order: z.number().default(99),
      // Manual colour override. Wins over extracted colours when present.
      palette: z.object({ deep: z.string(), accent: z.string(), paper: z.string() }).partial().optional(),
      // Image used for automatic colour extraction (path inside src/assets).
      extractFrom: z.string().optional(),
      views: z
        .array(
          z.object({
            view: z.string(), // links, feed, shop...
            device: z.enum(['desktop', 'mobile']),
            image: image(),
            alt: z.string(),
          }),
        )
        .default([]),
    }),
});

/** Brands, platforms and people for the homepage reel. The relationship is always shown. */
const brands = defineCollection({
  loader: file('src/content/brands.yaml'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      group: z.enum(['employer', 'platform', 'event', 'collaboration', 'client']),
      relation: z.string(), // always-visible caption, e.g. "Paid social, via Viral Fission"
      logo: image().optional(), // supplied logo file; names are typeset until then
      approved: z.boolean().default(false),
      order: z.number().default(99),
    }),
});

export const collections = { projects, storefronts, archive, labStorefronts, brands };
