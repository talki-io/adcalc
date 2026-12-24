import { getPageItems } from '@/shared/lib/pagination';
import type { Pagination } from '@/shared/lib/usePagination';
import { cx } from './cx';
import { Icon } from './Icon';
import styles from './Pager.module.css';

interface PagerProps {
  /** 所属列表的名称，供读屏区分同一页面上的多个分页 */
  label: string;
  pagination: Pagination<unknown>;
}

/** 列表分页。只有一页时不显示 */
export function Pager({ label, pagination }: PagerProps) {
  const { rows, offset, page, pageCount, total, setPage } = pagination;
  if (pageCount === 1) return null;

  return (
    <nav className={styles.pager} aria-label={`${label} 分页`}>
      <span className={styles.summary}>
        第 {offset + 1}–{offset + rows.length} 行，共 {total} 行
      </span>
      <div className={styles.pages}>
        <button
          type="button"
          aria-label="上一页"
          title="上一页"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          <Icon name="chevronLeft" size={16} strokeWidth={2} />
        </button>
        {getPageItems(page, pageCount).map((item, index) =>
          item === 'gap' ? (
            <span key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={cx(item === page && styles.current)}
              aria-label={`第 ${item} 页`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="下一页"
          title="下一页"
          disabled={page === pageCount}
          onClick={() => setPage(page + 1)}
        >
          <Icon name="chevronRight" size={16} strokeWidth={2} />
        </button>
      </div>
    </nav>
  );
}
