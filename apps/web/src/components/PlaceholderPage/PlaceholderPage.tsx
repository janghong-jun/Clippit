import { PageHeader } from '@clippit/ui';

type PlaceholderPageProps = {
  title: string;
  description?: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="placeholder-page">
      <PageHeader title={title} description={description ?? '3단계 골격 — 4단계에서 구현 예정'} />
    </div>
  );
}
