'use client';

import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { IconButton } from '../IconButton/IconButton';

export type ActionMenuEntry = {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  variant?: 'default' | 'danger';
  icon?: ReactNode;
};

type ActionMenuProps = {
  triggerLabel: string;
  items: ActionMenuEntry[];
};

function IconMore() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="5" cy="12" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="19" cy="12" r="1.75" />
    </svg>
  );
}

export function ActionMenu({ triggerLabel, items }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close, open]);

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => {
        wrapRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
      });
    }
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const menuItems = Array.from(
      wrapRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    const index = menuItems.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      menuItems[(index + 1) % menuItems.length]?.focus();
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      menuItems[(index - 1 + menuItems.length) % menuItems.length]?.focus();
    }
    if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="action-menu" ref={wrapRef}>
      <IconButton
        ref={triggerRef}
        label={triggerLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen(prev => !prev)}
        onKeyDown={onTriggerKeyDown}
      >
        <IconMore />
      </IconButton>
      {open ? (
        <div id={panelId} className="action-menu__panel" role="menu" onKeyDown={onMenuKeyDown}>
          {items.map(item => {
            const className = [
              'action-menu__item',
              item.variant === 'danger' ? 'action-menu__item--danger' : '',
            ]
              .filter(Boolean)
              .join(' ');
            if (item.href) {
              return (
                <a
                  key={item.id}
                  role="menuitem"
                  className={className}
                  href={item.href}
                  onClick={() => setOpen(false)}
                >
                  {item.icon}
                  {item.label}
                </a>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className={className}
                onClick={() => {
                  item.onSelect?.();
                  setOpen(false);
                }}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
