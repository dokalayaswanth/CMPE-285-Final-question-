import { useCallback, useEffect, useMemo, useState } from 'react';
import { deleteVote, fetchItems, fetchMyVotes, submitVote } from './api';
import { BottomNav } from './components/BottomNav';
import { EndOfDeck } from './components/EndOfDeck';
import { EmptyState } from './components/EmptyState';
import { LoadingState } from './components/LoadingState';
import { MatchesView } from './components/MatchesView';
import { MyVotesView } from './components/MyVotesView';
import { ProgressBar } from './components/ProgressBar';
import { ResultsView } from './components/ResultsView';
import { SwipeCard, type SwipeExitTrigger } from './components/SwipeCard';
import { VoteButtons } from './components/VoteButtons';
import { useSession } from './hooks/useSession';
import type { AnimeItem, TabId, VoteChoice } from './types';

interface LastVote {
  itemId: string;
  choice: VoteChoice;
}

export default function App() {
  const sessionId = useSession();
  const [tab, setTab] = useState<TabId>('swipe');
  const [items, setItems] = useState<AnimeItem[]>([]);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastVote, setLastVote] = useState<LastVote | null>(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [exitTrigger, setExitTrigger] = useState<SwipeExitTrigger | null>(null);
  const [votesRefreshKey, setVotesRefreshKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [allItems, myVotes] = await Promise.all([fetchItems(), fetchMyVotes(sessionId)]);
      setItems(allItems);
      setVotedIds(new Set(myVotes.votes.map((v) => v.itemId)));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const deckItems = useMemo(() => {
    if (reviewMode) return items;
    return items.filter((item) => !votedIds.has(item.id));
  }, [items, votedIds, reviewMode]);

  const [deckIndex, setDeckIndex] = useState(0);

  useEffect(() => {
    setDeckIndex(0);
  }, [reviewMode, items.length]);

  const current = deckItems[deckIndex];
  const next = deckItems[deckIndex + 1];
  const votedCount = votedIds.size;
  const total = items.length;

  const onCardExited = useCallback(
    async (direction: 'left' | 'right', itemId: string) => {
      const item = items.find((i) => i.id === itemId);
      if (!item) return;

      const choice: VoteChoice = direction === 'right' ? 'yes' : 'no';
      setExitTrigger(null);
      setIsAnimating(false);

      setVotedIds((prev) => new Set(prev).add(itemId));
      setLastVote({ itemId, choice });
      setVotesRefreshKey((k) => k + 1);

      if (reviewMode) {
        setDeckIndex((i) => i + 1);
      }

      try {
        await submitVote(itemId, choice, sessionId);
        setError(null);
      } catch (e) {
        setVotedIds((prev) => {
          const nextSet = new Set(prev);
          nextSet.delete(itemId);
          return nextSet;
        });
        setLastVote(null);
        setError(e instanceof Error ? e.message : 'Vote failed — try again');
      }
    },
    [items, reviewMode, sessionId]
  );

  const beginVote = useCallback(
    (choice: VoteChoice) => {
      if (!current || isAnimating) return;
      setIsAnimating(true);
      setError(null);
      setExitTrigger({
        direction: choice === 'yes' ? 'right' : 'left',
        itemId: current.id,
        id: Date.now(),
      });
    },
    [current, isAnimating]
  );

  const handleUndo = async () => {
    if (!lastVote || isAnimating) return;
    setIsAnimating(true);
    try {
      await deleteVote(lastVote.itemId, sessionId);
      setVotedIds((prev) => {
        const nextSet = new Set(prev);
        nextSet.delete(lastVote.itemId);
        return nextSet;
      });
      setLastVote(null);
      setVotesRefreshKey((k) => k + 1);
      if (reviewMode) {
        setDeckIndex((i) => Math.max(0, i - 1));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Undo failed');
    } finally {
      setIsAnimating(false);
    }
  };

  const renderSwipe = () => {
    if (loading) return <LoadingState message="Loading anime deck..." />;
    if (error && items.length === 0) {
      return (
        <EmptyState
          title="Something went wrong"
          message={error}
          action={
            <button type="button" onClick={loadData} className="rounded-xl bg-white/15 px-4 py-2 text-sm">
              Retry
            </button>
          }
        />
      );
    }

    if (!reviewMode && deckItems.length === 0) {
      return (
        <EndOfDeck
          onViewResults={() => setTab('results')}
          onViewMatches={() => setTab('matches')}
          onReview={() => setReviewMode(true)}
        />
      );
    }

    if (reviewMode && deckIndex >= deckItems.length && deckItems.length > 0) {
      return (
        <EmptyState
          title="Review complete"
          message="You've browsed the full deck again."
          action={
            <button
              type="button"
              onClick={() => {
                setReviewMode(false);
                setDeckIndex(0);
              }}
              className="rounded-xl bg-white/15 px-4 py-2 text-sm"
            >
              Done
            </button>
          }
        />
      );
    }

    if (!current) {
      return <EmptyState title="No cards" message="No anime available to vote on." />;
    }

    return (
      <div className="flex flex-1 flex-col gap-3 overflow-hidden px-4 pb-2 pt-2">
        <header className="shrink-0 text-center">
          <h1 className="bg-gradient-to-r from-pink-300 to-violet-300 bg-clip-text text-2xl font-extrabold text-transparent">
            AniVote
          </h1>
          <p className="text-sm text-white/70">Would you watch this anime?</p>
        </header>

        {error && (
          <p className="shrink-0 rounded-lg bg-red-500/20 px-3 py-2 text-center text-xs text-red-200">
            {error}
          </p>
        )}

        <ProgressBar
          current={reviewMode ? Math.min(deckIndex + 1, total) : votedCount}
          total={total}
        />

        <p className="shrink-0 text-center text-xs text-white/50">
          Swipe right = Yes · Swipe left = No
        </p>

        <div className="relative mx-auto w-full max-w-sm flex-1 min-h-[320px]">
          {next && (
            <SwipeCard
              key={`under-${next.id}`}
              item={next}
              isTop={false}
              onExited={() => {}}
            />
          )}
          {current && (
            <SwipeCard
              key={current.id}
              item={current}
              isTop
              onExited={(dir, id) => void onCardExited(dir, id)}
              exitTrigger={exitTrigger}
            />
          )}
        </div>

        <VoteButtons
          onNo={() => beginVote('no')}
          onYes={() => beginVote('yes')}
          onUndo={() => void handleUndo()}
          canUndo={!!lastVote}
          disabled={isAnimating}
        />
      </div>
    );
  };

  return (
    <div className="app-shell">
      <main className="scroll-panel flex flex-col">
        {tab === 'swipe' && renderSwipe()}
        {tab === 'results' && <ResultsView poll />}
        {tab === 'matches' && <MatchesView sessionId={sessionId} refreshKey={votesRefreshKey} />}
        {tab === 'myvotes' && <MyVotesView sessionId={sessionId} refreshKey={votesRefreshKey} />}
      </main>
      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
