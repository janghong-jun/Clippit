import { CategoryDelete } from '@/features/categories/CategoryDelete';

type Props = { params: Promise<{ id: string }> };

export default async function CategoryDeletePage({ params }: Props) {
  const { id } = await params;
  return <CategoryDelete categoryId={id} />;
}
