import { useEffect, useMemo, useState } from 'react';
import { fetchResults } from '../api';
import type { ResultItem, SortMode } from '../types';
import { PosterImage } from './PosterImage';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'most_wanted', label: 'Most Wanted' },
  { value: 'most_skipped', label: 'Most Skipped' },
  { value: 'most_divisive', label: 'Most Divisive' },
  { value: 'most_votes', label: 'Most Votes' },
];

function sortResults(items: ResultItem[], mode: SortMode): ResultItem[] {
  const copy = [...items];
  switch (mode) {
    case 'most_wanted':
      return copy.sort((a, b) => b.yes_percentage - a.yes_percentage || b.total_votes - a.total_votes);
    case 'most_skipped':
      return copy.sort((a, b) => {
        const aNo = a.total_votes > 0 ? a.no_count / a.total_votes : 0;
        const bNo = b.total_votes > 0 ? b.no_count / b.total_votes : 0;
        return bNo - aNo || b.total_votes - a.total_votes;
      });
    case 'most_divisive':
      return copy.sort((a, b) => b.divisiveness - a.divisiveness || b.total_votes - a.total_votes);
    case 'most_votes':
      return copy.sort((a, b) => b.total_votes - a.total_votes);
    default:
      return copy;
  }
}

interface ResultsViewProps {
  poll?: boolean;
}

export function ResultsView({ poll = true }: ResultsViewProps) {
  const [results, setResults] = useState<ResultItem[]>([]);
  const [sort, setSort] = useState<SortMode>('most_wanted');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [genreFilter, setGenreFilter] = useState('all');

  const load = async () => {
    try {
      const data = await fetchResults();
      setResults(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (!poll) return;
    const id = setInterval(load, 10_000);
    return () => clearInterval(id);
  }, [poll]);

  const genres = useMemo(() => {
    const set = new Set(results.map((r) => r.genre));
    return ['all', ...Array.from(set).sort()];
  }, [results]);

  const filtered = useMemo(() => {
    const base = genreFilter === 'all' ? results : results.filter((r) => r.genre === genreFilter);
    return sortResults(base, sort);
  }, [results, sort, genreFilter]);

  if (loading) return <LoadingState message="Loading results..." />;
  if (error) {
    return (
      <EmptyState
        title="Could not load results"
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
        <h2 className="text-xl font-bold">Community Results</h2>
        <p className="text-xs text-white/60">Updates every 10 seconds</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setSort(opt.value)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              sort === opt.value ? 'bg-pink-500 text-white' : 'bg-white/10 text-white/70'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <select
        value={genreFilter}
        onChange={(e) => setGenreFilter(e.target.value)}
        className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white"
      >
        {genres.map((g) => (
          <option key={g} value={g} className="bg-slate-900">
            {g === 'all' ? 'All genres' : g}
          </option>
        ))}
      </select>

      <div className="flex flex-col gap-3">
        {filtered.map((item, index) => (
          <article
            key={item.id}
            className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold">
              {index + 1}
            </span>
            <div className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-800">
              <PosterImage
                src={item.image_url}
                alt={`${item.name} poster`}
                className="h-full w-full"
                imgClassName="h-full w-full object-contain object-center"
                fallbackClassName="rounded-lg p-1 text-[10px]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold">{item.name}</h3>
              <p className="text-xs text-white/50">{item.genre}</p>
              <div className="mt-1 flex gap-3 text-xs">
                <span className="text-green-400">Yes {item.yes_count}</span>
                <span className="text-red-400">No {item.no_count}</span>
                <span className="text-white/60">{item.total_votes} votes</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400"
                  style={{ width: `${item.yes_percentage}%` }}
                />
              </div>
              <p className="mt-1 text-xs font-medium text-pink-300">{item.yes_percentage}% would watch</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
