import axios from 'axios';

export const backendOrigin = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export function backendUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${backendOrigin}${normalizedPath}`;
}

export const api = axios.create({
  baseURL: backendUrl('/api'),
  withCredentials: true,
});
