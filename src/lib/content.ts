import { getCollection } from 'astro:content';

/** Prefix an internal path with the configured `base` (needed on GitHub Pages project sites). */
export const url = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

// TODO: replace with your real email before sharing the site.
export const email = 'your-email@example.com';
export const links = {
  linkedin: 'https://www.linkedin.com/',
  github: 'https://github.com/asumpon',
};

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

export async function getJournal() {
  return (await getCollection('journal', (e) => !e.data.draft)).sort(byOrder);
}

export async function getWork() {
  return (await getCollection('work', (e) => !e.data.draft)).sort(byOrder);
}

export type IndexEntry = { id: string; title: string; kind: string; year: number; href: string };

/** Journal + work merged into one list, newest first. */
export async function getIndex(): Promise<IndexEntry[]> {
  const [journal, work] = await Promise.all([getJournal(), getWork()]);
  return [
    ...journal.map((e) => ({ id: e.id, title: e.data.title, kind: e.data.kind, year: e.data.year, href: url(`/journal/${e.id}/`) })),
    ...work.map((e) => ({ id: e.id, title: e.data.title, kind: 'Work', year: e.data.year, href: url(`/work/${e.id}/`) })),
  ].sort((a, b) => b.year - a.year);
}
