import type {
  CreateTourRequestPayload,
  TourRequestDetail,
  TourRequestListItem,
} from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message =
      body?.error ??
      body?.title ??
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  createRequest: (payload: CreateTourRequestPayload) =>
    apiFetch<TourRequestDetail>('/api/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  listRequests: () =>
    apiFetch<TourRequestListItem[]>('/api/requests'),

  getRequest: (id: string) =>
    apiFetch<TourRequestDetail>(`/api/requests/${id}`),
};
