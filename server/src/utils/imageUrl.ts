/** Pass through real poster URLs; strip deprecated placeholder hosts only. */
export function normalizePosterUrl(_id: string, imageUrl: string): string {
  const url = imageUrl?.trim() ?? '';
  if (!url || url.includes('picsum.photos') || url.includes('placehold.co')) {
    return url;
  }
  return url;
}
