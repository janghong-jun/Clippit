import type { CategoryRepository, LinkRepository } from '@clippit/storage';

export type AppThunkExtra = {
  categories: CategoryRepository;
  links: LinkRepository;
};
