export interface Show {
  id: string;
  title: string;
  description?: string;
  posterPath?: string;
  tmdbId?: number;
  type: ShowType;
  status: ShowStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Episode {
  id: string;
  title: string;
  episodeNumber: number;
  seasonNumber: number;
  description?: string;
  airDate?: Date;
  tmdbId?: number;
  showId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProgress {
  id: string;
  showId: string;
  episodeId?: string;
  watched: boolean;
  watchedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum ShowType {
  TV_SHOW = "TV_SHOW",
  MOVIE = "MOVIE",
}

export enum ShowStatus {
  WATCHING = "WATCHING",
  COMPLETED = "COMPLETED",
  DROPPED = "DROPPED",
  PLAN_TO_WATCH = "PLAN_TO_WATCH",
}

export interface ShowWithProgress extends Show {
  episodes?: Episode[];
  progress?: UserProgress[];
  nextEpisode?: Episode;
  totalEpisodes?: number;
  watchedEpisodes?: number;
}

export interface SuggestionResponse {
  show: ShowWithProgress;
  reason: string;
  episode?: Episode;
}

export interface TMDBShow {
  id: number;
  name: string;
  overview: string;
  poster_path?: string;
  media_type: "tv" | "movie";
}

export interface TMDBEpisode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  air_date?: string;
}
