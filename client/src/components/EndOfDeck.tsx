interface EndOfDeckProps {
  onViewResults: () => void;
  onViewMatches: () => void;
  onReview: () => void;
}

export function EndOfDeck({ onViewResults, onViewMatches, onReview }: EndOfDeckProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="text-5xl" aria-hidden>
        🎌
      </div>
      <div>
        <h2 className="text-2xl font-bold text-white">All caught up!</h2>
        <p className="mt-2 text-sm text-white/70">
          You&apos;ve voted on every anime in the deck. See how the community voted.
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <button
          type="button"
          onClick={onViewResults}
          className="rounded-2xl bg-gradient-to-r from-pink-500 to-violet-600 px-4 py-3 font-semibold text-white shadow-lg"
        >
          View Results
        </button>
        <button
          type="button"
          onClick={onViewMatches}
          className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 font-semibold text-white"
        >
          View Matches
        </button>
        <button
          type="button"
          onClick={onReview}
          className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-white/70"
        >
          Review Deck
        </button>
      </div>
    </div>
  );
}
