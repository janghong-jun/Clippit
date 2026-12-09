'use client';

import type { Category } from '@clippit/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Link from 'next/link';
import { CategoryMosaic } from '@/components/CategoryMosaic/CategoryMosaic';
import { IconGrip } from '@/components/icons/Icons';
import styles from './categories.module.scss';

type Props = {
  category: Category;
  thumbnails: string[];
};

export function SortableCategoryRow({ category, thumbnails }: Props) {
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
        <IconGrip width={20} height={20} />
      </button>
      <Link className={styles.rowMain} href={`/category/${category.id}`}>
        <span className={styles.swatch} style={{ backgroundColor: category.color }} aria-hidden />
        <span className={styles.link}>{category.name}</span>
      </Link>
      <CategoryMosaic
        thumbnails={thumbnails}
        accentColor={category.color}
        maxTiles={2}
        className={styles.rowMosaic}
      />
    </li>
  );
}
