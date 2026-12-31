import { getStoredToken, storeTokens, clearTokens } from './storage';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'https://spot-scout-api.onrender.com/api/v1';

const request = async (path: string, options: RequestInit = {}): Promise<any> => {
  const token = await getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error || `Request failed (${res.status})`);
  }

  return res.json();
};

export const api = {
  // Auth
  register: (body: { phone: string; name: string; password?: string }) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { phone: string; password?: string }) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  verifyOtp: (body: { phone: string; otp: string }) =>
    request('/auth/verify-otp', { method: 'POST', body: JSON.stringify(body) }),
  refresh: (body: { refreshToken: string }) =>
    request('/auth/refresh', { method: 'POST', body: JSON.stringify(body) }),
  logout: (body?: { refreshToken?: string }) =>
    request('/auth/logout', {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  // Spots
  listSpots: (params?: { q?: string; category?: string; limit?: number; offset?: number }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request(`/spots${qs ? `?${qs}` : ''}`);
  },
  nearbySpots: (params: { lat: number; lng: number; radius?: number; limit?: number }) => {
    const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)]))).toString();
    return request(`/spots/nearby?${qs}`);
  },
  getSpot: (id: string) => request(`/spots/${id}`),
  getCrowd: (id: string) => request(`/spots/${id}/crowd`),
  createSpot: (body: {
    name: string;
    category: string;
    city: string;
    state?: string;
    latitude: number;
    longitude: number;
    description?: string;
  }) => request('/spots', { method: 'POST', body: JSON.stringify(body) }),

  // Votes
  getVotes: (spotId: string) => request(`/votes/${spotId}`),
  submitVote: (body: { spotId: string; crowdLevel: number; note?: string }) =>
    request('/votes', { method: 'POST', body: JSON.stringify(body) }),

  // Saved
  listSaved: () => request('/saved'),
  saveSpot: (spotId: string) => request(`/saved/${spotId}`, { method: 'POST' }),
  removeSaved: (spotId: string) => request(`/saved/${spotId}`, { method: 'DELETE' }),

  // Reports
  listReports: () => request('/reports'),
  submitReport: (body: { spotId: string; reportType: string; description?: string }) =>
    request('/reports', { method: 'POST', body: JSON.stringify(body) }),
  getReport: (id: string) => request(`/reports/${id}`),

  // Token storage
  getToken: async () => {
    const t = await getStoredToken();
    return t;
  },
  setTokens: (access: string, refresh: string) => storeTokens(access, refresh),
  clearTokens: () => clearTokens(),
};

export { BASE_URL };