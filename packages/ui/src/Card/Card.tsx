import type { ReactNode } from 'react';

type CardProps = {
  children: ReactNode;
  as?: 'div' | 'article' | 'li';
  className?: string;
};

export function Card({ children, as: Component = 'div', className }: CardProps) {
  return (
    <Component className={['card', className].filter(Boolean).join(' ')}>{children}</Component>
  );
}
