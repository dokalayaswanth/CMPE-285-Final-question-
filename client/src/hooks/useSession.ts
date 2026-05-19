import { useMemo } from 'react';

const SESSION_KEY = 'AniVote_session_id';

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function useSession(): string {
  return useMemo(() => {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = createSessionId();
    localStorage.setItem(SESSION_KEY, id);
    return id;
  }, []);
}

export function resetSession(): string {
  const id = createSessionId();
  localStorage.setItem(SESSION_KEY, id);
  return id;
}
