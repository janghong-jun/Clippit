export type LinkType = 'video' | 'playlist';

export type Category = {
  id: string;
  userId: string;
  name: string;
  color: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type Link = {
  id: string;
  userId: string;
  categoryId: string;
  linkType: LinkType;
  videoId: string | null;
  playlistId: string | null;
  url: string;
  title: string;
  thumbnailUrl: string;
  memo: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};
