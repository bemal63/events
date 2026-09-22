export interface Post {
  id: string;
  title: string;
  text: string;
  tags: string[];
  imageUrl?: string | null;
  viewsCount: number;
  createdAt: string;
  user?: {
    id: string;
    username: string;
    avatarUrl?: string | null;
  };
}

export interface PostsState {
  items: Post[]
  status: 'loading' | 'loaded' | 'error';
}
