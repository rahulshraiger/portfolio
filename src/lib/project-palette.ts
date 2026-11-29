import type { CollectionEntry } from 'astro:content';
import { resolvePalette, assertContrast, type ResolvedPalette } from './palette';
import { isPreview } from './mode';

// Fallback hue per chapter, used when a project has no image or hue of its own.
const chapterHue: Record<number, number> = { 1: 20, 2: 250, 3: 240, 4: 352 };
const cache = new Map<string, Promise<ResolvedPalette>>();

export function projectPalette(p: CollectionEntry<'projects'>): Promise<ResolvedPalette> {
  if (!cache.has(p.id)) {
    cache.set(p.id, resolvePalette(p.data.palette, p.data.extractFrom, chapterHue[p.data.chapter], 0.06).then((pal) => {
      assertContrast(p.data.title, pal, isPreview);
      return pal;
    }));
  }
  return cache.get(p.id)!;
}

export function storefrontPalette(s: CollectionEntry<'storefronts'>): Promise<ResolvedPalette> {
  const key = 'sf:' + s.id;
  if (!cache.has(key)) cache.set(key, resolvePalette(s.data.palette, s.data.extractFrom, 30, 0.02));
  return cache.get(key)!;
}
