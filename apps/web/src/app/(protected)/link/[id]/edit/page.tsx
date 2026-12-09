import { LinkEditForm } from '@/features/links/LinkEditForm';

type Props = { params: Promise<{ id: string }> };

export default async function LinkEditPage({ params }: Props) {
  const { id } = await params;
  return <LinkEditForm linkId={id} />;
}
