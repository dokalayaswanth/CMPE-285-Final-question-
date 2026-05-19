/** Legacy fallback path for components still using onError handlers. */
export const FALLBACK_POSTER = '/anime-posters/unavailable.svg';

export function onAnimeImageError(img: HTMLImageElement, name: string, genre?: string): void {
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.onerror = null;
  img.src = FALLBACK_POSTER;
  img.alt = genre ? `${name} (${genre})` : name;
}
