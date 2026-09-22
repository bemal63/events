import { Post } from "features/post/types";
import axios from "../axios"

interface FetchPostsResponse {
  data: Post[];
}

export interface CreatePostPayload {
  title: string;
  text: string;
  tags?: string[];
  imageUrl?: string | null;
}

export const fetchPosts = async (): Promise<FetchPostsResponse> => {
  const { data } = await axios.get('/posts');
  return { data: data as Post[] };
};

export const fetchPost = async (id: string): Promise<Post> => {
  const { data } = await axios.get(`/posts/${id}`);
  return data as Post;
};

export const createPost = async (payload: CreatePostPayload): Promise<Post> => {
  const { data } = await axios.post("/posts", payload);
  return data as Post;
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
