import { useId, type CSSProperties } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './SegmentedControl.module.css';

interface Segment<T extends string> {
  value: T;
  label: string;
  icon: IconName;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  segments: readonly Segment<T>[];
  onChange: (value: T) => void;
}

/** 图标分段控件。底层是单选按钮组，可用方向键切换；名称在悬停时显示并供读屏朗读 */
export function SegmentedControl<T extends string>({
  label,
  value,
  segments,
  onChange,
}: SegmentedControlProps<T>) {
  const name = useId();
  const index = segments.findIndex((segment) => segment.value === value);

  return (
    <div
      className={styles.track}
      role="radiogroup"
      aria-label={label}
      style={{ '--count': segments.length, '--index': index } as CSSProperties}
    >
      <span className={styles.thumb} aria-hidden="true" />
      {segments.map((segment) => (
        <label key={segment.value} className={styles.segment} title={segment.label}>
          <input
            type="radio"
            name={name}
            aria-label={segment.label}
            checked={segment.value === value}
            onChange={() => onChange(segment.value)}
          />
          <Icon name={segment.icon} size={16} />
        </label>
      ))}
    </div>
  );
}
