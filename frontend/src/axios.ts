import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL as string
});

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    } as typeof config.headers;
  }

  return config;
});

instance.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && !error.config?.url?.includes("/auth/login")) {
    window.dispatchEvent(new Event("auth:expired"));
  }
  return Promise.reject(error);
});

export default instance;
