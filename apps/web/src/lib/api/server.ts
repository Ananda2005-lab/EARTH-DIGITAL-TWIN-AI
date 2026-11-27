import { cookies } from 'next/headers';

import { api, type RequestOptions } from './client';

/**
 * Server Component gateway caller that forwards the browser's auth cookies
 * and `edt_access` bearer token so signed-in pages render the user's real
 * database records instead of treating SSR requests as anonymous.
 */
export async function serverApi<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const store = cookies();
  const accessToken = store.get('edt_access')?.value;
  const cookieHeader = store
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join('; ');

  return api<T>(path, {
    ...options,
    accessToken: options.accessToken ?? accessToken,
    headers: {
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
      ...options.headers,
    },
  });
}
