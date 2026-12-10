'use client';

import { CATEGORY_COLOR_OPTIONS } from '@clippit/core';
import { type KeyboardEvent, useCallback, useId, useRef } from 'react';
import { IconCheck } from '@/components/icons/Icons';
import { contrastTextOnHex } from '@/lib/contrastText';

type Props = {
  value: string;
  onChange: (hex: string) => void;
};

export function CategoryColorField({ value, onChange }: Props) {
  const groupId = useId();
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedIndex = CATEGORY_COLOR_OPTIONS.findIndex(o => o.hex === value);

  const focusIndex = (index: number) => {
    const len = CATEGORY_COLOR_OPTIONS.length;
    const next = ((index % len) + len) % len;
    const option = CATEGORY_COLOR_OPTIONS[next];
    if (option) onChange(option.hex);
    optionRefs.current[next]?.focus();
  };

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusIndex(index + 1);
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusIndex(index - 1);
    }
  }, []);

  return (
    <fieldset className="category-form__color-field">
      <legend className="category-form__field-legend">색상</legend>
      <div
        id={groupId}
        className="category-form__color-grid"
        role="radiogroup"
        aria-label="카테고리 색상"
      >
        {CATEGORY_COLOR_OPTIONS.map((option, index) => {
          const selected = value === option.hex;
          return (
            <button
              key={option.hex}
              ref={el => {
                optionRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              tabIndex={index === (selectedIndex >= 0 ? selectedIndex : 0) ? 0 : -1}
              className={[
                'category-form__color-swatch',
                selected ? 'category-form__color-swatch--selected' : '',
              ].join(' ')}
              style={{ backgroundColor: option.hex }}
              onClick={() => onChange(option.hex)}
              onKeyDown={e => onKeyDown(e, index)}
            >
              {selected ? (
                <IconCheck
                  width={18}
                  height={18}
                  className="category-form__color-check"
                  style={{ color: contrastTextOnHex(option.hex) }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
