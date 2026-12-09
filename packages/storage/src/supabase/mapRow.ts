import type { Category, Link } from '@clippit/types';

export type CategoryRow = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LinkRow = {
  id: string;
  user_id: string;
  category_id: string;
  link_type: 'video' | 'playlist';
  video_id: string | null;
  playlist_id: string | null;
  url: string;
  title: string;
  thumbnail_url: string;
  memo: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    color: row.color,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapLinkRow(row: LinkRow): Link {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    linkType: row.link_type,
    videoId: row.video_id,
    playlistId: row.playlist_id,
    url: row.url,
    title: row.title,
    thumbnailUrl: row.thumbnail_url,
    memo: row.memo,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
