import type { ReactNode } from 'react';
import styles from './ScreenHeader.module.scss';

type ScreenHeaderProps = {
  title: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  subtitle?: ReactNode;
};

export function ScreenHeader({ title, leading, actions, subtitle }: ScreenHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.main}>
        {leading ? <div className={styles.leading}>{leading}</div> : null}
        <div className={styles.titles}>
          <h1 className={styles.title}>{title}</h1>
          {subtitle ? <div className={styles.subtitle}>{subtitle}</div> : null}
        </div>
      </div>
      {actions ? (
        <div className={styles.actions} role="group" aria-label="화면 작업">
          {actions}
        </div>
      ) : null}
    </header>
  );
}
