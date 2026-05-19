import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMyVotes } from '../api';
import type { MyVoteRecord } from '../types';
import { PosterImage } from './PosterImage';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';

type FilterMode = 'all' | 'yes' | 'no';

interface MyVotesViewProps {
  sessionId: string;
  /** Bump to refetch when returning from swipe tab after voting. */
  refreshKey?: number;
}

export function MyVotesView({ sessionId, refreshKey = 0 }: MyVotesViewProps) {
  const [votes, setVotes] = useState<MyVoteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>('all');

  const load = useCallback(async () => {
    try {
      const data = await fetchMyVotes(sessionId);
      setVotes(data.votes);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load your votes');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    setLoading(true);
    void load();
  }, [load, refreshKey]);

  const liked = useMemo(() => votes.filter((v) => v.choice === 'yes'), [votes]);
  const disliked = useMemo(() => votes.filter((v) => v.choice === 'no'), [votes]);

  const filtered = useMemo(() => {
    if (filter === 'yes') return liked;
    if (filter === 'no') return disliked;
    return votes;
  }, [filter, votes, liked, disliked]);

  if (loading) return <LoadingState message="Loading your votes..." />;
  if (error) {
    return (
      <EmptyState
        title="Could not load votes"
        message={error}
        action={
          <button type="button" onClick={load} className="rounded-xl bg-white/15 px-4 py-2 text-sm">
            Retry
          </button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 pb-6">
      <div>
        <h2 className="text-xl font-bold">My Votes</h2>
        <p className="text-xs text-white/60">Your personal liked and disliked anime (this device)</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <SummaryCard label="Liked" value={liked.length} accent="green" />
        <SummaryCard label="Disliked" value={disliked.length} accent="red" />
        <SummaryCard label="Total" value={votes.length} accent="violet" />
      </div>

      <div className="flex gap-2">
        {(
          [
            { id: 'all' as const, label: 'All' },
            { id: 'yes' as const, label: 'Liked' },
            { id: 'no' as const, label: 'Disliked' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`flex-1 rounded-full px-3 py-2 text-xs font-semibold transition ${
              filter === opt.id
                ? 'bg-violet-500 text-white'
                : 'bg-white/10 text-white/70 hover:bg-white/15'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {votes.length === 0 ? (
        <EmptyState
          title="No votes yet"
          message="Swipe on the deck to like or dislike anime. Your votes will appear here."
        />
      ) : filter === 'yes' && liked.length === 0 ? (
        <EmptyState title="No liked anime yet" message="You have not liked any anime yet." />
      ) : filter === 'no' && disliked.length === 0 ? (
        <EmptyState title="No disliked anime yet" message="You have not disliked any anime yet." />
      ) : filter === 'all' ? (
        <div className="flex flex-col gap-4">
          {liked.length > 0 && <VoteSection title="Liked Anime" votes={liked} />}
          {disliked.length > 0 && <VoteSection title="Disliked Anime" votes={disliked} />}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((vote) => (
            <VoteCard key={vote.itemId} vote={vote} />
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: 'green' | 'red' | 'violet';
}) {
  const colors = {
    green: 'border-green-400/30 bg-green-500/10 text-green-300',
    red: 'border-red-400/30 bg-red-500/10 text-red-300',
    violet: 'border-violet-400/30 bg-violet-500/10 text-violet-200',
  };
  return (
    <div className={`rounded-2xl border p-3 text-center ${colors[accent]}`}>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs font-medium opacity-90">{label}</p>
    </div>
  );
}

function VoteSection({ title, votes }: { title: string; votes: MyVoteRecord[] }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold text-white/80">{title}</h3>
      <div className="flex flex-col gap-2">
        {votes.map((vote) => (
          <VoteCard key={vote.itemId} vote={vote} />
        ))}
      </div>
    </section>
  );
}

function VoteCard({ vote }: { vote: MyVoteRecord }) {
  const isYes = vote.choice === 'yes';
  return (
    <article className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="flex h-24 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-800">
        <PosterImage
          src={vote.image_url}
          alt={`${vote.name} poster`}
          className="h-full w-full"
          imgClassName="h-full w-full object-contain object-center"
          fallbackClassName="rounded-lg p-1 text-[10px]"
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              isYes ? 'bg-green-500/25 text-green-300' : 'bg-red-500/25 text-red-300'
            }`}
          >
            {isYes ? 'Liked' : 'Disliked'}
          </span>
          <span className="rounded-full bg-violet-500/25 px-2 py-0.5 text-xs text-violet-200">
            {vote.genre}
          </span>
        </div>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-white">{vote.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-white/60">{vote.description}</p>
      </div>
    </article>
  );
}
