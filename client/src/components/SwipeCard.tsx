import { animate, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { AnimeItem } from '../types';
import { PosterImage } from './PosterImage';

const SWIPE_THRESHOLD = 100;
const EXIT_X = 520;
const SNAP_SPRING = { type: 'spring' as const, stiffness: 260, damping: 24 };
const EXIT_TRANSITION = { duration: 0.28, ease: [0.32, 0.72, 0, 1] as const };

export interface SwipeExitTrigger {
  direction: 'left' | 'right';
  itemId: string;
  id: number;
}

interface SwipeCardProps {
  item: AnimeItem;
  isTop: boolean;
  /** Called after the card finishes flying off-screen. */
  onExited: (direction: 'left' | 'right', itemId: string) => void;
  /** Button votes: parent bumps id to trigger the same fly-off animation. */
  exitTrigger?: SwipeExitTrigger | null;
}

export function SwipeCard({ item, isTop, onExited, exitTrigger }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-18, 0, 18]);
  const yesOpacity = useTransform(x, [40, 120], [0, 1]);
  const noOpacity = useTransform(x, [-120, -40], [1, 0]);
  const exitingRef = useRef(false);

  const flyOff = async (direction: 'left' | 'right') => {
    if (exitingRef.current || !isTop) return;
    exitingRef.current = true;
    const target = direction === 'right' ? EXIT_X : -EXIT_X;
    await animate(x, target, EXIT_TRANSITION);
    onExited(direction, item.id);
  };

  const snapBack = () => {
    if (exitingRef.current) return;
    animate(x, 0, SNAP_SPRING);
  };

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (!isTop || exitingRef.current) return;
    if (info.offset.x > SWIPE_THRESHOLD) {
      void flyOff('right');
    } else if (info.offset.x < -SWIPE_THRESHOLD) {
      void flyOff('left');
    } else {
      snapBack();
    }
  };

  useEffect(() => {
    x.set(0);
    exitingRef.current = false;
  }, [item.id, x]);

  useEffect(() => {
    if (!isTop || !exitTrigger || exitTrigger.itemId !== item.id) return;
    void flyOff(exitTrigger.direction);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-run when trigger id changes
  }, [exitTrigger?.id]);

  return (
    <motion.article
      className="absolute inset-0 touch-none select-none"
      style={{ x, rotate, zIndex: isTop ? 10 : 1 }}
      drag={isTop && !exitingRef.current ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      dragMomentum={false}
      onDragEnd={isTop ? handleDragEnd : undefined}
      initial={false}
      animate={{
        scale: isTop ? 1 : 0.96,
        opacity: isTop ? 1 : 0.85,
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    >
      <motion.div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/95 to-slate-950 shadow-2xl shadow-violet-950/50">
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 bg-green-500/20"
          style={{ opacity: yesOpacity }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 bg-red-500/20"
          style={{ opacity: noOpacity }}
        />

        <motion.div className="relative flex h-[58%] min-h-0 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-b from-slate-800/90 to-slate-950 px-3 pt-3">
          <PosterImage
            src={item.image_url}
            alt={`${item.name} poster`}
            className="h-full w-full max-h-full"
            imgClassName="mx-auto h-full max-h-full w-auto max-w-full object-contain object-center drop-shadow-lg"
          />
          <motion.div
            className="pointer-events-none absolute left-4 top-4 z-10 rotate-[-12deg] rounded-lg border-4 border-green-400 bg-slate-950/60 px-3 py-1 text-lg font-bold text-green-400 backdrop-blur-sm"
            style={{ opacity: yesOpacity }}
          >
            WATCH
          </motion.div>
          <motion.div
            className="pointer-events-none absolute right-4 top-4 z-10 rotate-[12deg] rounded-lg border-4 border-red-400 bg-slate-950/60 px-3 py-1 text-lg font-bold text-red-400 backdrop-blur-sm"
            style={{ opacity: noOpacity }}
          >
            SKIP
          </motion.div>
        </motion.div>

        <motion.div className="flex flex-1 flex-col gap-2 overflow-hidden border-t border-white/10 p-4">
          <span className="w-fit rounded-full bg-violet-500/35 px-3 py-1 text-xs font-semibold tracking-wide text-violet-100">
            {item.genre}
          </span>
          <h2 className="line-clamp-2 text-xl font-bold leading-tight text-white">{item.name}</h2>
          <p className="line-clamp-4 text-sm leading-relaxed text-white/75">{item.description}</p>
        </motion.div>
      </motion.div>
    </motion.article>
  );
}
