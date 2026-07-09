import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getCompleteURL(path: string): string {
  const baseURL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3071';
  return new URL(path, baseURL).toString();
}

export function getAssetUrl(versionId: string, type?: 'thumbnail' | 'preview'): string {
  const baseURL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3071';
  let url = `${baseURL}/api/assets/file/${versionId}`;
  if (type) {
    url += `?type=${type}`;
  }
  return url;
}

export function getFileUrl(path: string): string {
  if (!path) return "";

  const baseURL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3071';
  const r2PublicUrl = 'https://pub-ea71a1ca615f47c99137e25c1077455e.r2.dev';

  // If it's a direct R2 URL, route it through our proxy to avoid CORS issues
  if (path.startsWith(r2PublicUrl)) {
    const key = path.substring(r2PublicUrl.length + 1); // remove URL + trailing slash
    return `${baseURL}/api/public/storage/${key}`;
  }

  if (path.startsWith('http')) return path;

  const cleanPath = path.startsWith('/') ? path.substring(1) : path;

  // If it's a folder/file structure (no 'uploads/' prefix), use the storage proxy
  if (cleanPath.includes('/') && !cleanPath.startsWith('uploads/')) {
    return `${baseURL}/api/public/storage/${cleanPath}`;
  }

  return `${baseURL}/${cleanPath}`;
}
