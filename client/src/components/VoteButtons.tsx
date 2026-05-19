interface VoteButtonsProps {
  onNo: () => void;
  onYes: () => void;
  onUndo?: () => void;
  canUndo: boolean;
  disabled?: boolean;
}

export function VoteButtons({ onNo, onYes, onUndo, canUndo, disabled }: VoteButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-3 px-4 pb-2">
      <button
        type="button"
        onClick={onNo}
        disabled={disabled}
        className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-red-400/60 bg-red-500/20 text-xl font-bold text-red-300 shadow-lg shadow-red-900/30 transition active:scale-95 disabled:opacity-40"
        aria-label="Vote no"
      >
        ✕
      </button>

      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo || disabled}
        className="flex h-10 min-w-[4.5rem] items-center justify-center rounded-full border border-white/20 bg-white/10 px-3 text-xs font-medium text-white/80 transition active:scale-95 disabled:opacity-30"
      >
        Undo
      </button>

      <button
        type="button"
        onClick={onYes}
        disabled={disabled}
        className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-green-400/60 bg-green-500/20 text-xl font-bold text-green-300 shadow-lg shadow-green-900/30 transition active:scale-95 disabled:opacity-40"
        aria-label="Vote yes"
      >
        ♥
      </button>
    </div>
  );
}
