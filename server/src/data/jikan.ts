import type { AnimeItem } from '../types.js';

const JIKAN_TOP_URL = 'https://api.jikan.moe/v4/top/anime';
const MIN_ITEMS = 100;
const PAGE_DELAY_MS = 1200;
const MAX_RETRIES = 3;
const DESCRIPTION_MAX = 160;

export interface JikanAnimeRaw {
  mal_id: number;
  title: string;
  title_english: string | null;
  synopsis: string | null;
  score?: number | null;
  rank?: number | null;
  year?: number | null;
  aired?: { prop?: { from?: { year?: number | null } | null } | null } | null;
  genres?: { name: string }[];
  images?: {
    jpg?: {
      image_url?: string;
      large_image_url?: string;
    };
  };
}

export interface AnimeSeedRecord extends AnimeItem {
  mal_id: number;
  score: number | null;
  rank: number | null;
  year: number | null;
}

interface JikanTopResponse {
  data: JikanAnimeRaw[];
  pagination?: { has_next_page?: boolean };
}

export function shortenSynopsis(synopsis: string | null | undefined, max = DESCRIPTION_MAX): string {
  const text = (synopsis ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return 'No synopsis available.';
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trim();
  return `${trimmed}…`;
}

export function mapJikanAnime(raw: JikanAnimeRaw): AnimeSeedRecord | null {
  if (!raw.mal_id) return null;

  const name = (raw.title_english ?? '').trim() || raw.title?.trim();
  const image_url =
    raw.images?.jpg?.large_image_url?.trim() || raw.images?.jpg?.image_url?.trim() || '';
  if (!name || !image_url) return null;

  const genre = raw.genres?.[0]?.name?.trim() || 'Anime';
  const year = raw.year ?? raw.aired?.prop?.from?.year ?? null;

  return {
    id: `anime-${raw.mal_id}`,
    name,
    genre,
    description: shortenSynopsis(raw.synopsis),
    image_url,
    mal_id: raw.mal_id,
    score: raw.score ?? null,
    rank: raw.rank ?? null,
    year: year ?? null,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchTopPage(page: number): Promise<JikanTopResponse> {
  const url = `${JIKAN_TOP_URL}?page=${page}`;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const response = await fetch(url);
    if (response.status === 429) {
      lastError = new Error(`Jikan API rate limited (429) for page ${page}`);
      await sleep(PAGE_DELAY_MS * (attempt + 2));
      continue;
    }
    if (!response.ok) {
      throw new Error(`Jikan API request failed (${response.status}) for page ${page}`);
    }
    return (await response.json()) as JikanTopResponse;
  }

  throw lastError ?? new Error(`Jikan API request failed for page ${page}`);
}

/** Fetch top anime from Jikan until at least `minItems` valid records are collected. */
export async function fetchAnimeFromJikan(minItems = MIN_ITEMS): Promise<AnimeSeedRecord[]> {
  const items: AnimeSeedRecord[] = [];
  const seen = new Set<number>();
  let page = 1;
  const maxPages = 10;

  while (items.length < minItems && page <= maxPages) {
    const payload = await fetchTopPage(page);
    for (const raw of payload.data ?? []) {
      if (!raw.mal_id || seen.has(raw.mal_id)) continue;
      const mapped = mapJikanAnime(raw);
      if (!mapped) continue;
      seen.add(raw.mal_id);
      items.push(mapped);
    }

    if (items.length >= minItems) break;
    if (!payload.pagination?.has_next_page) break;
    page += 1;
    await sleep(PAGE_DELAY_MS);
  }

  if (items.length < minItems) {
    throw new Error(`Jikan API returned only ${items.length} valid anime (need ${minItems})`);
  }

  return items.slice(0, minItems);
}

export function toAnimeItems(records: AnimeSeedRecord[]): AnimeItem[] {
  return records.map((record, index) => ({
    id: record.id,
    name: record.name,
    genre: record.genre,
    description: record.description,
    image_url: record.image_url,
    sort_order: record.rank ?? index + 1,
  }));
}
