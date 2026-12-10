import type { Category, Link } from '@clippit/types';

export type RepositoryResult<T> = { ok: true; data: T } | { ok: false; error: RepositoryError };

export type RepositoryError = {
  code: 'NOT_FOUND' | 'CONFLICT' | 'VALIDATION' | 'UNAUTHORIZED' | 'NETWORK' | 'UNKNOWN';
  message: string;
};

export type AppSession = {
  userId: string;
  displayName: string | null;
  avatarUrl: string | null;
};

export interface AuthRepository {
  getSession(): Promise<RepositoryResult<AppSession | null>>;
  signInWithKakao(options?: { redirectTo?: string }): Promise<RepositoryResult<void>>;
  signOut(): Promise<RepositoryResult<void>>;
  deleteAccount(): Promise<RepositoryResult<void>>;
  onAuthStateChange(callback: (session: AppSession | null) => void): () => void;
}

export interface CategoryRepository {
  listByUser(): Promise<RepositoryResult<Category[]>>;
  getById(id: string): Promise<RepositoryResult<Category>>;
  create(input: { name: string; color: string }): Promise<RepositoryResult<Category>>;
  update(id: string, input: { name?: string; color?: string }): Promise<RepositoryResult<Category>>;
  delete(id: string): Promise<RepositoryResult<void>>;
  reorder(orderedIds: string[]): Promise<RepositoryResult<Category[]>>;
}

export type CreateLinkInput = {
  categoryId: string;
  linkType: Link['linkType'];
  videoId: string | null;
  playlistId: string | null;
  url: string;
  title: string;
  thumbnailUrl: string;
  memo?: string;
};

export type UpdateLinkInput = Partial<
  Omit<CreateLinkInput, 'categoryId'> & { categoryId?: string }
>;

export interface LinkRepository {
  listByUser(): Promise<RepositoryResult<Link[]>>;
  listByCategory(categoryId: string): Promise<RepositoryResult<Link[]>>;
  getById(id: string): Promise<RepositoryResult<Link>>;
  create(input: CreateLinkInput): Promise<RepositoryResult<Link>>;
  update(id: string, input: UpdateLinkInput): Promise<RepositoryResult<Link>>;
  delete(id: string): Promise<RepositoryResult<void>>;
  move(
    linkId: string,
    targetCategoryId: string,
    sortOrder?: number
  ): Promise<RepositoryResult<Link>>;
  reorder(categoryId: string, orderedIds: string[]): Promise<RepositoryResult<Link[]>>;
  listRecent(limit?: number): Promise<RepositoryResult<Link[]>>;
  recentThumbnailsPerCategory(
    perCategory?: number
  ): Promise<RepositoryResult<Record<string, string[]>>>;
  countByUser(): Promise<RepositoryResult<number>>;
  linkCountsByCategory(): Promise<RepositoryResult<Record<string, number>>>;
}
