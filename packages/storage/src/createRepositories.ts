import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseAuthRepository } from './repositories/supabaseAuthRepository';
import { createSupabaseCategoryRepository } from './repositories/supabaseCategoryRepository';
import { createSupabaseLinkRepository } from './repositories/supabaseLinkRepository';
import type { AuthRepository, CategoryRepository, LinkRepository } from './repositories/types';

export type Repositories = {
  auth: AuthRepository;
  categories: CategoryRepository;
  links: LinkRepository;
};

export type CreateRepositoriesConfig = {
  supabaseUrl: string;
  anonKey: string;
};

export function createRepositories(
  client: SupabaseClient,
  config: CreateRepositoriesConfig
): Repositories {
  return {
    auth: createSupabaseAuthRepository(client, config),
    categories: createSupabaseCategoryRepository(client),
    links: createSupabaseLinkRepository(client),
  };
}
