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

export const clientTypeLabels = {
  creator: 'Creator',
  realtor: 'Realtor',
  podcaster: 'Podcaster',
  influencer: 'Influencer',
  business: 'Business',
  other: 'Other',
} as const;

export const workLabels = {
  built: 'Built',
  optimised: 'Optimised',
  'built-and-optimised': 'Built and optimised',
} as const;

export const archiveTypeLabels = {
  behance: 'Behance',
  social: 'Social creative',
  event: 'Event campaigns',
  carousel: 'Carousels',
  branding: 'Branding',
  video: 'Video and YouTube',
  other: 'Other',
} as const;
