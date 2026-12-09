import { LinkDetail } from '@/features/links/LinkDetail';

type Props = { params: Promise<{ id: string }> };

export default async function LinkDetailPage({ params }: Props) {
  const { id } = await params;
  return <LinkDetail linkId={id} />;
}
