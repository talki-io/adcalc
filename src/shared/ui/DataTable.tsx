import type { ReactNode, Ref } from 'react';
import { cx } from './cx';
import styles from './DataTable.module.css';

interface DataTableProps {
  /** 表格用途，供读屏与键盘用户识别滚动区域 */
  label: string;
  className?: string;
  /** 横向滚动区域，用于从外部控制滚动位置 */
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** 可横向滚动的数据表，首列固定。单元格修饰类见 tableStyles */
export function DataTable({ label, className, ref, children }: DataTableProps) {
  return (
    <div ref={ref} className={styles.scroller} role="region" aria-label={label} tabIndex={0}>
      <table className={cx(styles.table, className)}>{children}</table>
    </div>
  );
}

export { styles as tableStyles };
