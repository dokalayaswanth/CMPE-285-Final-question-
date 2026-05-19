import { useState } from 'react';

interface PosterImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackClassName?: string;
}

export function PosterImage({
  src,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-contain object-center',
  fallbackClassName = '',
}: PosterImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src?.trim() || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 via-slate-900 to-violet-950 p-4 text-center ${className} ${fallbackClassName}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-3xl opacity-40" aria-hidden>
          🎬
        </span>
        <p className="text-xs font-medium leading-snug text-white/60">Anime poster unavailable</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={`${imgClassName} ${className}`.trim()}
      draggable={false}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
