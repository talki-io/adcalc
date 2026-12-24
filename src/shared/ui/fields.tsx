import { useState, type SelectHTMLAttributes } from 'react';
import type { CostTier } from '@/types/workspace';
import { cx } from './cx';
import styles from './fields.module.css';
import { Icon } from './Icon';

interface NumberFieldProps {
  id?: string;
  label?: string;
  value: number | string;
  step?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onChange: (raw: string) => void;
}

/**
 * 数字输入框。编辑过程中原样保留用户键入的内容（包括清空、只输入了小数点等中间状态），
 * 离开输入框后显示实际参与计算的值。
 */
export function NumberField({
  id,
  label,
  value,
  step,
  prefix,
  suffix,
  className,
  onChange,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <span className={cx(styles.box, styles.number, className)}>
      {prefix && <span className={styles.unit}>{prefix}</span>}
      <input
        id={id}
        type="number"
        inputMode="decimal"
        aria-label={label}
        step={step}
        value={draft ?? value}
        onChange={(event) => {
          setDraft(event.target.value);
          onChange(event.target.value);
        }}
        onBlur={() => setDraft(null)}
      />
      {suffix && <span className={styles.unit}>{suffix}</span>}
    </span>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  className?: string;
  onChange: (value: string) => void;
}

export function TextField({ label, value, className, onChange }: TextFieldProps) {
  return (
    <span className={cx(styles.box, className)}>
      <input
        type="text"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  );
}

/** 下拉选择，箭头自绘以保证各系统外观一致 */
export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={cx(styles.selectBox, className)}>
      <select {...props} />
      <Icon name="chevronUpDown" size={14} strokeWidth={2} />
    </span>
  );
}

interface TierSelectProps {
  id?: string;
  label?: string;
  value: CostTier;
  onChange: (tier: CostTier) => void;
}

export function TierSelect({ id, label, value, onChange }: TierSelectProps) {
  return (
    <Select
      id={id}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as CostTier)}
    >
      <option value="1">单件</option>
      <option value="2">两件</option>
    </Select>
  );
}
