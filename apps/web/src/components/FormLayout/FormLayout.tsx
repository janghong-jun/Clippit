import type { FormEventHandler, ReactNode } from 'react';
import styles from './FormLayout.module.scss';

type FormLayoutProps = {
  title: string;
  leading: ReactNode;
  headerActions?: ReactNode;
  footer: ReactNode;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
};

export function FormLayout({
  title,
  leading,
  headerActions,
  footer,
  onSubmit,
  children,
}: FormLayoutProps) {
  return (
    <main id="main-content" className={styles.root}>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <header className={styles.header}>
          <div className={styles.headerMain}>
            {leading}
            <h1 className={styles.title}>{title}</h1>
          </div>
          {headerActions ? <div className={styles.headerActions}>{headerActions}</div> : null}
        </header>

        <div className={styles.body}>
          <div className={styles.bodyInner}>{children}</div>
        </div>

        <div className={styles.footer}>{footer}</div>
      </form>
    </main>
  );
}
