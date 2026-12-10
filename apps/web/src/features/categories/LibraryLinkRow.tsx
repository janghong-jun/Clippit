'use client';

import type { Link } from '@clippit/types';
import { LinkCard } from '@/components/LinkCard/LinkCard';

type Props = {
  link: Link;
};

export function LibraryLinkRow({ link }: Props) {
  return (
    <li className="categories-library-item">
      <LinkCard link={link} variant="list" />
    </li>
  );
}
