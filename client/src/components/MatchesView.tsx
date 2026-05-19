import { useEffect, useMemo, useState } from 'react';
import { fetchMyVotes, fetchResults } from '../api';
import type { MyVoteRecord, ResultItem } from '../types';
import { PosterImage } from './PosterImage';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';

const MATCH_THRESHOLD = 70;

interface MatchesViewProps {
  sessionId: string;
  refreshKey?: number;
}

export function MatchesView({ sessionId, refreshKey = 0 }: MatchesViewProps) {
  const [votes, setVotes] = useState<MyVoteRecord[]>([]);
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [myVotesRes, allResults] = await Promise.all([
          fetchMyVotes(sessionId),
          fetchResults(),
        ]);
        setVotes(myVotesRes.votes);
        setResults(allResults);
        setError(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load matches');
      } finally {
        setLoading(false);
      }
    })();
  }, [sessionId, refreshKey]);

  const matches = useMemo(() => {
    const yesIds = new Set(votes.filter((v) => v.choice === 'yes').map((v) => v.itemId));
    return results.filter(
      (r) => yesIds.has(r.id) && r.yes_percentage >= MATCH_THRESHOLD && r.total_votes > 0
    );
  }, [votes, results]);

  if (loading) return <LoadingState message="Finding your matches..." />;
  if (error) {
    return <EmptyState title="Could not load matches" message={error} />;
  }

  if (matches.length === 0) {
    return (
      <EmptyState
        title="No matches yet"
        message={`Vote yes on anime you love. Matches appear when you voted yes and global yes-rate is at least ${MATCH_THRESHOLD}%.`}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 pb-6">
      <div>
        <h2 className="text-xl font-bold">Your Matches</h2>
        <p className="text-xs text-white/60">
          You voted yes · Community yes ≥ {MATCH_THRESHOLD}%
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {matches.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-pink-400/30 bg-gradient-to-br from-pink-500/10 to-violet-600/10"
          >
            <div className="flex h-44 w-full items-center justify-center bg-gradient-to-b from-slate-800 to-slate-950 px-3 py-2">
              <PosterImage
                src={item.image_url}
                alt={`${item.name} poster`}
                className="h-full w-full"
                imgClassName="max-h-full max-w-full object-contain object-center"
              />
            </div>
            <div className="p-3">
              <span className="rounded-full bg-pink-500/30 px-2 py-0.5 text-xs text-pink-200">
                {item.genre}
              </span>
              <h3 className="mt-1 font-semibold">{item.name}</h3>
              <p className="mt-1 text-sm text-white/70">{item.description}</p>
              <p className="mt-2 text-sm font-medium text-green-300">
                {item.yes_percentage}% of voters would watch
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
