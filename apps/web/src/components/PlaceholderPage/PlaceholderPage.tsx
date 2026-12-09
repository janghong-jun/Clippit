import { PageHeader } from '@clippit/ui';
import styles from './PlaceholderPage.module.scss';

type PlaceholderPageProps = {
  title: string;
  description?: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className={styles.wrap}>
      <PageHeader title={title} description={description ?? '3단계 골격 — 4단계에서 구현 예정'} />
    </div>
  );
}
