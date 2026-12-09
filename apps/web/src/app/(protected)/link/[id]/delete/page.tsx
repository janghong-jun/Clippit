import { LinkDelete } from '@/features/links/LinkDelete';

type Props = { params: Promise<{ id: string }> };

export default async function LinkDeletePage({ params }: Props) {
  const { id } = await params;
  return <LinkDelete linkId={id} />;
}
