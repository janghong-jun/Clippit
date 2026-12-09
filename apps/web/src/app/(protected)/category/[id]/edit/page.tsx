import { CategoryForm } from '@/features/categories/CategoryForm';

type Props = { params: Promise<{ id: string }> };

export default async function CategoryEditPage({ params }: Props) {
  const { id } = await params;
  return <CategoryForm mode="edit" categoryId={id} />;
}
