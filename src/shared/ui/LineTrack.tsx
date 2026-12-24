import type { Tone } from '@/types/workspace';
import { cx } from './cx';
import styles from './LineTrack.module.css';

/** 保本线在轨道上的固定位置，所有行一致，因此能连成一条贯穿全表的竖线 */
const LINE_AT = 62;

interface LineTrackProps {
  value: number;
  /** 盈利线：低于它可以达到目标利润 */
  safe: number;
  /** 保本线：高于它就亏损 */
  limit: number;
  tone: Tone;
  /** 完整的文字说明，用于悬停提示与读屏 */
  description: string;
}

/** 在统一刻度上标出数值与盈利线、保本线的相对位置，需放在 tableStyles.track 单元格中 */
export function LineTrack({ value, safe, limit, tone, description }: LineTrackProps) {
  if (!(limit > 0)) {
    return <span className={styles.empty}>保本线为负，每单必亏</span>;
  }

  const toPercent = (n: number) => Math.min(100, Math.max(0, (n / limit) * LINE_AT));
  const safeAt = toPercent(safe);
  const hasValue = Number.isFinite(value) && value > 0;
  const overflow = (value / limit) * LINE_AT > 96;

  return (
    <div className={styles.track} role="img" aria-label={description} title={description}>
      <span className={styles.good} style={{ width: `${safeAt}%` }} />
      <span
        className={styles.watch}
        style={{ left: `${safeAt}%`, width: `${LINE_AT - safeAt}%` }}
      />
      <span className={styles.bad} style={{ left: `${LINE_AT}%` }} />
      <span className={styles.line} style={{ left: `${LINE_AT}%` }} />
      {hasValue && (
        <span
          className={cx(styles.dot, styles[`${tone}Dot`], overflow && styles.overflow)}
          style={{ left: overflow ? undefined : `${Math.max(4, toPercent(value))}%` }}
        />
      )}
    </div>
  );
}

interface LineTrackHeadProps {
  lineLabel: string;
  start?: string;
  end?: string;
}

/** 轨道列的表头，把线的名称对齐到线的位置 */
export function LineTrackHead({ lineLabel, start = '盈利', end = '亏损' }: LineTrackHeadProps) {
  return (
    <div className={styles.head}>
      <span>{start}</span>
      <span className={styles.headLine} style={{ left: `${LINE_AT}%` }}>
        {lineLabel}
      </span>
      <span>{end}</span>
    </div>
  );
}
