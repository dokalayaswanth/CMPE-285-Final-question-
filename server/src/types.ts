export interface AnimeItem {
  id: string;
  name: string;
  genre: string;
  description: string;
  image_url: string;
  /** MyAnimeList rank order for stable deck sorting (lower = higher ranked). */
  sort_order?: number;
}

export type VoteChoice = 'yes' | 'no';

export interface VoteRow {
  id: number;
  item_id: string;
  session_id: string;
  choice: VoteChoice;
  created_at: string;
  updated_at: string;
}

export interface ResultRow {
  id: string;
  name: string;
  genre: string;
  description: string;
  image_url: string;
  yes_count: number;
  no_count: number;
  total_votes: number;
  yes_percentage: number;
  divisiveness: number;
}

export interface Analytics {
  total_votes: number;
  yes_votes: number;
  no_votes: number;
  unique_sessions: number;
  average_yes_rate: number;
}
