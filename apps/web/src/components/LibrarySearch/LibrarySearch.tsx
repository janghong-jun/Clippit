'use client';

import { Input } from '@clippit/ui';
import { IconSearch } from '@/components/icons/Icons';

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
};

export function LibrarySearch({
  value,
  onChange,
  placeholder = '영상·컬렉션 검색',
  id = 'library-search',
}: Props) {
  return (
    <div className="library-search">
      <span className="library-search__icon" aria-hidden>
        <IconSearch width={20} height={20} />
      </span>
      <Input
        id={id}
        name="library-search"
        label="라이브러리 검색"
        hideLabel
        className="library-search__field"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </div>
  );
}
