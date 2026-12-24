import { useState } from 'react';
import { getPageCount } from './pagination';

export interface Pagination<T> {
  /** 当前页的行 */
  rows: readonly T[];
  /** 当前页第一行在完整列表中的位置，从 0 开始 */
  offset: number;
  page: number;
  pageCount: number;
  total: number;
  setPage: (page: number) => void;
  /** 与新增行一起调用，翻到新行所在的最后一页 */
  showNewRow: () => void;
}

export function usePagination<T>(rows: readonly T[], pageSize: number): Pagination<T> {
  const [requested, setPage] = useState(1);
  const total = rows.length;
  const pageCount = getPageCount(total, pageSize);
  // 删除或导入后行数变少时，自动退回到仍然存在的最后一页
  const page = Math.min(requested, pageCount);
  const offset = (page - 1) * pageSize;

  return {
    rows: rows.slice(offset, offset + pageSize),
    offset,
    page,
    pageCount,
    total,
    setPage,
    showNewRow: () => setPage(getPageCount(total + 1, pageSize)),
  };
}
