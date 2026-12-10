import type { AuthRepository, CategoryRepository, LinkRepository } from '@clippit/storage';

export type AppThunkExtra = {
  auth: AuthRepository;
  categories: CategoryRepository;
  links: LinkRepository;
};
