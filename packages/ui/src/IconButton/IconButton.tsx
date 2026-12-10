import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { iconButtonStyles } from '../class-names';

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  label: string;
  variant?: 'ghost' | 'danger';
  children: ReactNode;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, variant = 'ghost', className, children, type = 'button', ...rest },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={[iconButtonStyles.iconButton, iconButtonStyles[variant], className]
        .filter(Boolean)
        .join(' ')}
      aria-label={label}
      {...rest}
    >
      {children}
    </button>
  );
});

export { iconButtonStyles } from '../class-names';
