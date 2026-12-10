import type { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  /** placeholder 보조 시 label 은 스크린리더용으로만 유지 */
  hideLabel?: boolean;
};

export function Input({ label, error, id, className, hideLabel, ...rest }: InputProps) {
  const inputId = id ?? rest.name;
  return (
    <div className="field">
      <label
        className={['field__label', hideLabel ? 'field__label--hidden' : '']
          .filter(Boolean)
          .join(' ')}
        htmlFor={inputId}
      >
        {label}
      </label>
      <input
        id={inputId}
        className={['input', error ? 'input--invalid' : '', className].filter(Boolean).join(' ')}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
