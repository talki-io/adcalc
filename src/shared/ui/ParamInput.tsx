import { useId } from 'react';
import type { ParamField } from '@/config/params';
import { NumberField } from './fields';
import styles from './ParamInput.module.css';

interface ParamInputProps {
  field: ParamField;
  value: number;
  onChange: (raw: string) => void;
}

/** 根据 config/params.ts 的定义渲染一个带说明的参数输入 */
export function ParamInput({ field, value, onChange }: ParamInputProps) {
  const id = useId();
  return (
    <div className={styles.param}>
      <label htmlFor={id}>{field.label}</label>
      <NumberField
        id={id}
        value={value}
        step={field.step}
        prefix={field.prefix}
        suffix={field.suffix}
        onChange={onChange}
      />
      <span className={styles.hint}>{field.hint}</span>
    </div>
  );
}
