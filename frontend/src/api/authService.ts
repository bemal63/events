import axios from "../httpClient";

export interface User {
  id: string;
  _id: string;
  email: string;
  username: string;
  login: string | null;
  avatarUrl: string | null;
}
export interface AuthResponse extends User { token: string }
export interface ProfilePayload { username: string; email: string; login?: string; avatarUrl: string | null }
export const login = async (payload: { identifier: string; password: string }): Promise<AuthResponse> =>
  (await axios.post<AuthResponse>("/auth/login", payload)).data;
export const register = async (payload: { username: string; login: string; email: string; password: string }): Promise<AuthResponse> =>
  (await axios.post<AuthResponse>("/auth/register", payload)).data;
export const getMe = async (): Promise<User> => (await axios.get<User>("/auth/me")).data;
export const updateProfile = async (payload: ProfilePayload): Promise<User> =>
  (await axios.patch<User>("/auth/me", payload)).data;
export const changePassword = async (payload: { currentPassword: string; newPassword: string }): Promise<AuthResponse> =>
  (await axios.patch<AuthResponse>("/auth/password", payload)).data;
export function apiError(error: unknown, fallback: string): string {
  const data = (error as { response?: { data?: unknown } } | null)?.response?.data;
  if (Array.isArray(data) && typeof data[0]?.msg === "string") return data[0].msg;
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") return data.message;
  return fallback;
}
