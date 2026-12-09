import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseCategoryRepository } from './repositories/supabaseCategoryRepository';
import { createSupabaseLinkRepository } from './repositories/supabaseLinkRepository';
import type { CategoryRepository, LinkRepository } from './repositories/types';

export type Repositories = {
  categories: CategoryRepository;
  links: LinkRepository;
};

export function createRepositories(client: SupabaseClient): Repositories {
  return {
    categories: createSupabaseCategoryRepository(client),
    links: createSupabaseLinkRepository(client),
  };
}
