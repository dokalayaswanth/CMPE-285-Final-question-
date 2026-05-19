export interface AnimeItem {
  id: string;
  name: string;
  genre: string;
  description: string;
  image_url: string;
}

export type VoteChoice = 'yes' | 'no';

export interface UserVote {
  id: number;
  item_id: string;
  session_id: string;
  choice: VoteChoice;
  created_at: string;
  updated_at: string;
  name?: string;
  genre?: string;
  description?: string;
  image_url?: string;
}

export interface ResultItem {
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

export type SortMode = 'most_wanted' | 'most_skipped' | 'most_divisive' | 'most_votes';

export interface MyVoteRecord {
  itemId: string;
  name: string;
  genre: string;
  description: string;
  image_url: string;
  choice: VoteChoice;
  created_at: string;
  updated_at: string;
}

export interface MyVotesResponse {
  sessionId: string;
  votes: MyVoteRecord[];
}

export type TabId = 'swipe' | 'results' | 'matches' | 'myvotes';
