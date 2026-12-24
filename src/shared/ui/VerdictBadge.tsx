import type { ReactNode } from 'react';
import type { Tone } from '@/types/workspace';
import { cx } from './cx';
import { Icon, type IconName } from './Icon';
import styles from './VerdictBadge.module.css';

const ICONS: Record<Tone, IconName> = { good: 'check', watch: 'exclaim', bad: 'close' };

/** 预警标签：颜色之外再用图标区分状态，不依赖辨色能力 */
export function VerdictBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={cx(styles.badge, styles[tone])}>
      <i className={styles.icon}>
        <Icon name={ICONS[tone]} size={11} strokeWidth={3} />
      </i>
      {children}
    </span>
  );
}
