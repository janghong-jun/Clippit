import type { ReactNode, SelectHTMLAttributes } from 'react';

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hideLabel?: boolean;
  children: ReactNode;
};

export function Select({ label, error, id, className, hideLabel, children, ...rest }: SelectProps) {
  const selectId = id ?? rest.name;

  return (
    <div className="field">
      <label
        className={['field__label', hideLabel ? 'field__label--hidden' : '']
          .filter(Boolean)
          .join(' ')}
        htmlFor={selectId}
      >
        {label}
      </label>
      <div className="select-wrap">
        <select
          id={selectId}
          className={['select', error ? 'select--invalid' : '', className]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={Boolean(error)}
          {...rest}
        >
          {children}
        </select>
        <span className="select__chevron" aria-hidden>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
