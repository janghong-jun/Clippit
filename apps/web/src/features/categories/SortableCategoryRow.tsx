'use client';

import type { Category } from '@clippit/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Link from 'next/link';
import styles from './categories.module.scss';

type Props = {
  category: Category;
};

export function SortableCategoryRow({ category }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: category.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={[styles.row, isDragging ? styles.rowDragging : ''].filter(Boolean).join(' ')}
    >
      <button
        type="button"
        className={styles.dragHandle}
        aria-label={`${category.name} 순서 변경`}
        {...attributes}
        {...listeners}
      >
        ⋮⋮
      </button>
      <span className={styles.swatch} style={{ backgroundColor: category.color }} aria-hidden />
      <Link className={styles.link} href={`/category/${category.id}`}>
        {category.name}
      </Link>
    </li>
  );
}
