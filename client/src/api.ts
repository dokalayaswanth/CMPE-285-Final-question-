import type { Analytics, AnimeItem, MyVotesResponse, ResultItem, UserVote, VoteChoice } from './types';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export function fetchItems(): Promise<AnimeItem[]> {
  return request('/api/items');
}

export function submitVote(itemId: string, choice: VoteChoice, sessionId: string) {
  return request<{ ok: boolean; vote: UserVote }>('/api/vote', {
    method: 'POST',
    body: JSON.stringify({ itemId, choice, sessionId }),
  });
}

export function deleteVote(itemId: string, sessionId: string) {
  return request<{ ok: boolean }>('/api/vote', {
    method: 'DELETE',
    body: JSON.stringify({ itemId, sessionId }),
  });
}

export function fetchMyVotes(sessionId: string): Promise<MyVotesResponse> {
  return request(`/api/my-votes/${encodeURIComponent(sessionId)}`);
}

export function fetchResults(): Promise<ResultItem[]> {
  return request('/api/results');
}

export function fetchAnalytics(): Promise<Analytics> {
  return request('/api/analytics');
}
