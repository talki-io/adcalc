import type { Tone } from '@/types/workspace';
import { cx } from './cx';
import styles from './InfoRibbon.module.css';

export interface InfoItem {
  label: string;
  value: string;
  /** 数值下方的补充说明，如它来自哪一行 */
  detail?: string;
  tone?: Tone;
}

interface InfoRibbonProps {
  label: string;
  items: readonly InfoItem[];
  /** inset：放在卡片内部时使用浅灰底 */
  variant?: 'card' | 'inset';
}

/** 一行并列的关键数字，中间以细线分隔；窄屏排成两列 */
export function InfoRibbon({ label, items, variant = 'card' }: InfoRibbonProps) {
  return (
    <dl className={cx(styles.ribbon, styles[variant])} aria-label={label}>
      {items.map((item) => (
        <div key={item.label} className={styles.item}>
          <dt>{item.label}</dt>
          <dd className={cx(styles.value, item.tone && styles[item.tone])}>{item.value}</dd>
          {item.detail && (
            <dd className={styles.detail} title={item.detail}>
              {item.detail}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
