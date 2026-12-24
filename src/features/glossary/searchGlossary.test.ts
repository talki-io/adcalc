import { expect, it } from 'vitest';
import { GLOSSARY } from './glossaryData';
import { searchGlossary } from './searchGlossary';

const count = (query: string) =>
  searchGlossary(GLOSSARY, query).reduce((sum, category) => sum + category.entries.length, 0);

it('没有关键词时返回全部 27 项', () => {
  expect(count('  ')).toBe(27);
});

it('不区分大小写，匹配公式与解释，并忽略加粗标记', () => {
  expect(count('becpa')).toBe(count('BECPA'));
  expect(count('目标 cpa ÷ cpc')).toBeGreaterThan(0);
  expect(count('不赚不赔时，一单能花的广告费。出单成本')).toBe(1);
});

it('没有匹配项的分类不出现', () => {
  expect(searchGlossary(GLOSSARY, 'Bid Cap').map((category) => category.id)).toEqual(['bidding']);
  expect(searchGlossary(GLOSSARY, '不存在的指标')).toEqual([]);
});
