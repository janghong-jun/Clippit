'use client';

import type { Category } from '@clippit/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconGrip } from '@/components/icons/Icons';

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
      className={['categories-row', isDragging ? 'categories-row--dragging' : '']
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className="categories-drag-handle"
        aria-label={`${category.name} 순서 변경`}
        {...attributes}
        {...listeners}
      >
        <IconGrip width={24} height={24} />
      </button>
      <span className="categories-order-main">
        <span
          className="categories-swatch"
          style={{ backgroundColor: category.color }}
          aria-hidden
        />
        <span className="categories-order-name">{category.name}</span>
      </span>
    </li>
  );
}
