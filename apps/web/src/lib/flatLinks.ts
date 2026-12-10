import type { Category, Link } from '@clippit/types';

export type LinkWithCategory = Link & { category?: Category };

/** 최신순 평탄 목록 */
export function flattenLinksByRecent(
  categories: Category[],
  linksByCategoryId: Record<string, Link[] | undefined>
): LinkWithCategory[] {
  const catById = new Map(categories.map(c => [c.id, c]));
  const all: LinkWithCategory[] = [];

  for (const cat of categories) {
    const bucket = linksByCategoryId[cat.id] ?? [];
    for (const link of bucket) {
      all.push({ ...link, category: catById.get(link.categoryId) });
    }
  }

  all.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return all;
}

export function filterLinksByQuery(links: LinkWithCategory[], query: string): LinkWithCategory[] {
  const q = query.trim().toLowerCase();
  if (!q) return links;
  return links.filter(
    l =>
      l.title.toLowerCase().includes(q) ||
      l.memo.toLowerCase().includes(q) ||
      (l.category?.name.toLowerCase().includes(q) ?? false)
  );
}
