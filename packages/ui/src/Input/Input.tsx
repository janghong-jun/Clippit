import type { InputHTMLAttributes } from 'react';
import styles from './Input.module.scss';

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  /** placeholder 보조 시 label 은 스크린리더용으로만 유지 */
  hideLabel?: boolean;
};

export function Input({ label, error, id, className, hideLabel, ...rest }: InputProps) {
  const inputId = id ?? rest.name;
  return (
    <div className={styles.field}>
      <label
        className={[styles.label, hideLabel ? styles.labelHidden : ''].filter(Boolean).join(' ')}
        htmlFor={inputId}
      >
        {label}
      </label>
      <input
        id={inputId}
        className={[styles.input, error ? styles.invalid : '', className].filter(Boolean).join(' ')}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
