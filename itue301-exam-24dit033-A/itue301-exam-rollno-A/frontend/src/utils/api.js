export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// Thin fetch wrapper. Throws an Error with .status on non-2xx responses.
export async function apiFetch(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(json.message || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return json;
}

// Same rule as the backend: 50 + 20*kg, x1.5 for express, rounded
export function estimateCharge(weightKg, serviceType) {
  const w = Number(weightKg);
  if (!w || w <= 0) return 0;
  let c = 50 + 20 * w;
  if (serviceType === 'express') c *= 1.5;
  return Math.round(c);
}
