import { getCollection, type CollectionEntry } from 'astro:content';
import { isPreview } from './mode';

export type Project = CollectionEntry<'projects'>;
export type Asset = NonNullable<Project['data']['cover']>;

export function assetsOf(p: Project): Asset[] {
  const d = p.data;
  const out: Asset[] = [];
  if (d.cover) out.push(d.cover);
  if (d.secondary) out.push(d.secondary);
  for (const b of d.blocks) {
    if ('asset' in b) out.push(b.asset);
    if ('items' in b && Array.isArray(b.items)) {
      for (const i of b.items) if (typeof i === 'object' && 'status' in i) out.push(i as Asset);
    }
    if (b.type === 'paths') for (const path of b.paths) out.push(...path.items);
  }
  return out;
}

/** A project can ship only when approved, cleared, fully evidenced and free of open questions. */
export function isReleasable(p: Project): boolean {
  const d = p.data;
  return (
    d.status === 'approved' &&
    d.visibility !== 'pending' &&
    d.todo.length === 0 &&
    assetsOf(p).every((a) => a.status !== 'placeholder')
  );
}

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  const visible = isPreview ? all : all.filter(isReleasable);
  return visible.sort((a, b) => a.data.order - b.data.order);
}

export async function getFeatured(): Promise<Project[]> {
  return (await getProjects())
    .filter((p) => p.data.featured !== undefined)
    .sort((a, b) => (a.data.featured ?? 0) - (b.data.featured ?? 0));
}

/** Assets that may be displayed in this build mode. */
export function displayable(a: Asset | undefined): a is Asset {
  if (!a) return false;
  return isPreview || a.status !== 'placeholder';
}

export function currentRole(p: Project) {
  return p.data.roles[p.data.roles.length - 1];
}
