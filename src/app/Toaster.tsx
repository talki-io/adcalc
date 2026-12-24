import { cx } from '@/shared/ui/cx';
import { Icon } from '@/shared/ui/Icon';
import { useToastStore } from '@/store/toastStore';
import styles from './Toaster.module.css';

export function Toaster() {
  const message = useToastStore((state) => state.message);
  const tone = useToastStore((state) => state.tone);
  const failed = tone === 'bad';
  return (
    <div className={styles.region} role="status">
      {message && (
        <p key={message} className={cx(styles.toast, failed && styles.bad)}>
          <i>
            <Icon name={failed ? 'exclaim' : 'check'} size={13} strokeWidth={2.8} />
          </i>
          <span>{message}</span>
        </p>
      )}
    </div>
  );
}
