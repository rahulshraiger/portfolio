import { getCollection, type CollectionEntry } from 'astro:content';
import { isPreview } from './mode';

export type Storefront = CollectionEntry<'storefronts'>;
export type ArchivePiece = CollectionEntry<'archive'>;

/** Production shows only real, cleared entries. Preview shows everything. */
const ready = (d: { status: string; cleared: boolean }) => d.status !== 'placeholder' && d.cleared;

export async function getStorefronts(): Promise<Storefront[]> {
  const all = await getCollection('storefronts');
  return all.filter((s) => isPreview || ready(s.data)).sort((a, b) => a.data.order - b.data.order);
}

export async function getArchive(): Promise<ArchivePiece[]> {
  const all = await getCollection('archive');
  return all.filter((a) => isPreview || ready(a.data)).sort((a, b) => a.data.order - b.data.order);
}

// Storefront categories (the live library).
export const categoryLabels = {
  influencer: 'Influencer', creator: 'Creator', actor: 'Actor', celebrity: 'Celebrity', podcaster: 'Podcaster',
  author: 'Author', 'real-estate': 'Real estate', gamer: 'Gamer', business: 'Business', other: 'Other',
} as const;
export const storefrontWorkLabels = { 'built-from-scratch': 'Built from scratch' } as const;

// Labels used by the design lab prototype (kept until the lab is retired).
export const clientTypeLabels = {
  creator: 'Creator', realtor: 'Realtor', podcaster: 'Podcaster', influencer: 'Influencer', business: 'Business', other: 'Other',
} as const;
export const workLabels = { built: 'Built', optimised: 'Optimised', 'built-and-optimised': 'Built and optimised' } as const;

export const brandGroupLabels = {
  employer: 'Where I’ve worked', platform: 'Platforms', event: 'Event', collaboration: 'Brand collaborations', client: 'Storefront clients',
} as const;
export async function getBrands() {
  const all = await getCollection('brands');
  return all.filter((b) => isPreview || b.data.approved).sort((a, b) => a.data.order - b.data.order);
}

export const archiveTypeLabels = {
  behance: 'Behance',
  social: 'Social creative',
  event: 'Event campaigns',
  carousel: 'Carousels',
  branding: 'Branding',
  video: 'Video and YouTube',
  other: 'Other',
} as const;
