import type { TabId } from '../types';

interface BottomNavProps {
  active: TabId;
  onChange: (tab: TabId) => void;
}

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'swipe', label: 'Swipe', icon: '🎴' },
  { id: 'myvotes', label: 'My Votes', icon: '📋' },
  { id: 'results', label: 'Results', icon: '📊' },
  { id: 'matches', label: 'Matches', icon: '✨' },
];

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="shrink-0 border-t border-white/10 bg-black/40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md">
      <div className="flex gap-1">
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl px-0.5 py-2 text-[10px] font-medium transition sm:text-xs ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-white/50 hover:bg-white/5 hover:text-white/80'
              }`}
            >
              <span className="text-lg" aria-hidden>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
