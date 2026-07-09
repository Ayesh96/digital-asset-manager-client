import { QueryClient, QueryFunction } from '@tanstack/react-query';

// Utility to throw on non-OK responses
async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    let errorMessage = res.statusText;
    try {
      // Try to get error message from JSON
      const errorData = await res.json();
      if (errorData && errorData.message) {
        errorMessage = errorData.message;
      }
    } catch (e) {
      // If JSON fails, the body might not be JSON or stream is already consumed
      // We don't try to read text() here to avoid further hangs if the connection is slow
    }
    throw new Error(`${res.status}: ${errorMessage}`);
  }
}

// Base URL detection
// In production, we usually want relative paths or an explicit VITE_BASE_URL
const getBaseUrl = () => {
  const envUrl = import.meta.env.VITE_BASE_URL;
  if (envUrl) return envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl;

  // Fallback for development vs production
  if (import.meta.env.DEV) return 'http://localhost:3071';

  // In production, if no URL is provided, default to current origin's /api
  return '/api';
};

const BASE_URL = getBaseUrl();

// General API request function
export async function apiRequest(
  method: string,
  url: string,
  data?: unknown
): Promise<Response> {
  const isFormData = data instanceof FormData;

  // Ensure url starts with /
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
  const fullUrl = `${BASE_URL}${normalizedUrl}`;

  const res = await fetch(fullUrl, {
    method,
    headers: isFormData ? {} : data ? { 'Content-Type': 'application/json' } : {},
    body: isFormData ? data : data ? JSON.stringify(data) : undefined,
    credentials: 'include',
  });

  await throwIfResNotOk(res);
  return res;
}

// React Query query function generator
type UnauthorizedBehavior = 'returnNull' | 'throw';

export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // queryKey is an array. We only join string segments for the URL path.
    // Objects are typically used for filters and should be handled by the queryFn if passed.
    const pathSegments = queryKey.filter(segment => typeof segment === 'string') as string[];

    // Normalize path segments to avoid double slashes or missing slashes
    const path = pathSegments
      .map(s => s.startsWith('/') ? s.slice(1) : s)
      .filter(Boolean)
      .join('/');

    const url = `${BASE_URL}/${path}`;

    const res = await fetch(url, {
      credentials: 'include',
    });

    if (unauthorizedBehavior === 'returnNull' && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

// React Query client instance
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: 'throw' }),
      refetchInterval: false,
      refetchOnWindowFocus: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
    mutations: {
      retry: false,
    },
  },
});

// Performance and debugging logs
queryClient.getQueryCache().subscribe((event) => {
  if (event.type === 'updated' && event.action.type === 'success') {
    console.log(`[Query Success] ${event.query.queryKey.join('/')}`);
  }
  if (event.type === 'updated' && event.action.type === 'error') {
    console.error(`[Query Error] ${event.query.queryKey.join('/')}:`, event.action.error);
  }
});
