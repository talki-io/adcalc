import type { ReactNode } from 'react';
import styles from './Sheet.module.css';

interface SheetProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

export function Sheet({ title, description, actions, children }: SheetProps) {
  return (
    <section className={styles.sheet}>
      <header className={styles.header}>
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}

export const SheetBody = ({ children }: { children: ReactNode }) => (
  <div className={styles.body}>{children}</div>
);

export const SheetNote = ({ children }: { children: ReactNode }) => (
  <p className={styles.note}>{children}</p>
);
