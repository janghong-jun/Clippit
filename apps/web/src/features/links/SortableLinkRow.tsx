'use client';

import type { Link } from '@clippit/types';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import NextLink from 'next/link';
import { IconGrip } from '@/components/icons/Icons';
import styles from './links.module.scss';

type Props = {
  link: Link;
};

export function SortableLinkRow({ link }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: link.id,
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
        aria-label={`${link.title} 순서 변경`}
        {...attributes}
        {...listeners}
      >
        <IconGrip width={20} height={20} />
      </button>
      {link.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- 외부 썸네일
        <img className={styles.thumb} src={link.thumbnailUrl} alt="" loading="lazy" />
      ) : (
        <span className={[styles.thumb, styles.thumbPlaceholder].join(' ')} aria-hidden>
          목록
        </span>
      )}
      <NextLink className={styles.linkTitle} href={`/link/${link.id}`}>
        {link.title}
      </NextLink>
    </li>
  );
}
