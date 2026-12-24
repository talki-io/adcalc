/** 页码从 1 开始；没有数据时也算一页 */
export function getPageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export type PageItem = number | 'gap';

/** 页码按钮序列。页数多时只保留首尾与当前页附近，其余用省略号代替 */
export function getPageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);

  // 靠近两端时多显示几页，使按钮数量保持不变，翻页时位置不跳动
  const start = Math.min(Math.max(page - 1, 3), pageCount - 4);
  const middle = [start, start + 1, start + 2];
  const left: PageItem = start === 3 ? 2 : 'gap';
  const right: PageItem = start === pageCount - 4 ? pageCount - 1 : 'gap';
  return [1, left, ...middle, right, pageCount];
}
