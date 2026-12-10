import type { ReactNode } from 'react';
import { PageFrame } from '@/components/PageFrame/PageFrame';
import { PageHeader } from '@/components/PageHeader/PageHeader';
import { LibrarySearch } from '@/components/LibrarySearch/LibrarySearch';

type Props = {
  title: string;
  lead?: ReactNode;
  actions?: ReactNode;
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
  };
  children: ReactNode;
};

export function LibraryPage({ title, lead, actions, search, children }: Props) {
  return (
    <PageFrame>
      <PageHeader variant="library" title={title} subtitle={lead} actions={actions} />
      {search ? (
        <LibrarySearch
          value={search.value}
          onChange={search.onChange}
          placeholder={search.placeholder}
        />
      ) : null}
      <div className="page-frame__body">{children}</div>
    </PageFrame>
  );
}
