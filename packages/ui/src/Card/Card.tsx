import type { ReactNode } from 'react';
import styles from './Card.module.scss';

type CardProps = {
  children: ReactNode;
  as?: 'div' | 'article' | 'li';
  className?: string;
};

export function Card({ children, as: Component = 'div', className }: CardProps) {
  return (
    <Component className={[styles.card, className].filter(Boolean).join(' ')}>{children}</Component>
  );
}
