import { stripMarkup } from '@/shared/ui/RichText';
import type { GlossaryCategory, GlossaryEntry } from './glossaryData';

const toSearchText = (entry: GlossaryEntry): string =>
  [entry.term, entry.en, ...entry.formulas, stripMarkup(entry.description)].join(' ').toLowerCase();

/** 在名称、英文名、公式与解释中查找关键词，去掉没有匹配项的分类 */
export function searchGlossary(
  categories: readonly GlossaryCategory[],
  query: string,
): GlossaryCategory[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return [...categories];
  return categories
    .map((category) => ({
      ...category,
      entries: category.entries.filter((entry) => toSearchText(entry).includes(keyword)),
    }))
    .filter((category) => category.entries.length > 0);
}
