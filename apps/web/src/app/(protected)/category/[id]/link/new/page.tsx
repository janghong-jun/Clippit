import { LinkNewForm } from '@/features/links/LinkNewForm';

type Props = { params: Promise<{ id: string }> };

export default async function LinkNewPage({ params }: Props) {
  const { id } = await params;
  return <LinkNewForm lockedCategoryId={id} />;
}
