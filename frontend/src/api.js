
const BASE_RAW = import.meta.env.VITE_API_URL || '/api';

// Remove trailing slashes
const BASE = BASE_RAW.replace(/\/+$/, '');

export const token = {
  get: () => localStorage.getItem('a4token'),

  set: (t) => localStorage.setItem('a4token', t),

  clear: () => localStorage.removeItem('a4token'),
};

export async function api(path, { method = 'GET', body } = {}) {

  // Prevent double slashes
  const cleanPath = '/' + path.replace(/^\/+/, '');

  const url = BASE + cleanPath;

  const headers = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(token.get()
      ? { Authorization: 'Bearer ' + token.get() }
      : {})
  };

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token.get()) {
    token.clear();
    window.location.href = '/admin';
  }

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}
