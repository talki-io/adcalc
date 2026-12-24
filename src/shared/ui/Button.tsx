import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.css';
import { cx } from './cx';
import { Icon, type IconName } from './Icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** toolbar 用于顶部工具栏，空间不足时只显示图标 */
  variant?: 'primary' | 'secondary' | 'danger' | 'toolbar';
  icon?: IconName;
}

export function Button({
  variant = 'secondary',
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button type="button" className={cx(styles.button, styles[variant], className)} {...props}>
      {icon && (
        <Icon
          name={icon}
          size={variant === 'toolbar' ? 18 : 15}
          strokeWidth={icon === 'plus' ? 2.2 : 1.6}
        />
      )}
      <span className={styles.label}>{children}</span>
    </button>
  );
}

interface RemoveButtonProps {
  /** 被删除对象的名称，用于读屏提示 */
  label: string;
  disabled: boolean;
  onClick: () => void;
}

export function RemoveButton({ label, disabled, onClick }: RemoveButtonProps) {
  return (
    <button
      type="button"
      className={styles.remove}
      aria-label={`删除 ${label}`}
      title={disabled ? '至少保留一行' : '删除'}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon name="close" size={14} strokeWidth={2} />
    </button>
  );
}
