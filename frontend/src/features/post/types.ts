export interface Post {
  id: string;
  title: string;
  text: string;
  tags: string[];
  imageUrl?: string | null;
  eventStartsAt?: string | null;
  eventLocation?: string | null;
  eventParticipationUrl?: string | null;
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
