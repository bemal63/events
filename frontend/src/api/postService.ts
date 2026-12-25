import { Post } from "features/post/types";
import axios from "../httpClient";

interface FetchPostsResponse {
  data: Post[];
}

export interface CreatePostPayload {
  title: string;
  text: string;
  tags?: string[];
  imageUrl?: string | null;
  eventStartsAt?: string | null;
  eventLocation?: string | null;
  eventParticipationUrl?: string | null;
}

interface FetchPostsOptions {
  upcoming?: boolean;
  signal?: AbortSignal;
}

export const fetchPosts = async ({ upcoming, signal }: FetchPostsOptions = {}): Promise<FetchPostsResponse> => {
  const { data } = await axios.get<Post[]>("/posts", {
    params: upcoming ? { upcoming: true } : undefined,
    signal,
  });
  return { data };
};

export const fetchPost = async (id: string, signal?: AbortSignal): Promise<Post> => {
  const { data } = await axios.get<Post>(`/posts/${id}`, { signal });
  return data;
};

export const createPost = async (payload: CreatePostPayload): Promise<Post> => {
  const { data } = await axios.post<Post>("/posts", payload);
  return data;
};

export const updatePost = async (id: string, payload: Partial<CreatePostPayload>): Promise<Post> => {
  const { data } = await axios.patch<Post>(`/posts/${id}`, payload);
  return data;
};

export const deletePost = async (id: string, signal?: AbortSignal): Promise<void> => {
  await axios.delete(`/posts/${id}`, { signal });
};

export const uploadImage = async (file: File): Promise<string> => {
  const form = new FormData();
  form.append("image", file);
  const { data } = await axios.post<{ url: string }>("/upload", form);
  return data.url;
};

export const resolveImageUrl = (url?: string | null): string => {
  if (!url) return "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080";
  if (url.startsWith("/uploads/")) {
    return `${(axios.defaults.baseURL || "").replace(/\/$/, "")}${url}`;
  }
  return url;
};
