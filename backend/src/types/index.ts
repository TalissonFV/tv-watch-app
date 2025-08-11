import {
  Show,
  Episode,
  UserProgress,
  ShowType,
  ShowStatus,
} from "@prisma/client";

// Request types
export interface CreateShowRequest {
  title: string;
  description?: string;
  posterPath?: string;
  tmdbId?: number;
  type?: ShowType;
  status?: ShowStatus;
}

export interface UpdateShowRequest {
  title?: string;
  description?: string;
  posterPath?: string;
  tmdbId?: number;
  type?: ShowType;
  status?: ShowStatus;
}

export interface CreateEpisodeRequest {
  title: string;
  episodeNumber: number;
  seasonNumber: number;
  description?: string;
  airDate?: Date;
  tmdbId?: number;
  showId: string;
}

export interface UpdateEpisodeRequest {
  title?: string;
  episodeNumber?: number;
  seasonNumber?: number;
  description?: string;
  airDate?: Date;
  tmdbId?: number;
}

export interface UpdateProgressRequest {
  watched: boolean;
  episodeId?: string;
}

export interface SuggestionRequest {
  mealTime?: "breakfast" | "lunch" | "dinner" | "snack";
  genre?: string;
  duration?: "short" | "medium" | "long";
  mood?: number;
}

// Response types
export interface ShowWithProgress extends Show {
  episodes: Episode[];
  progress: UserProgress[];
  _count?: {
    episodes: number;
    progress: number;
  };
}

export interface EpisodeWithProgress extends Episode {
  progress: UserProgress[];
}

export interface SuggestionResponse {
  show: ShowWithProgress;
  reason: string;
  mealTime?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Query types
export interface ShowFilters {
  status?: ShowStatus;
  type?: ShowType;
  search?: string;
  sortBy?: "title" | "rating" | "lastWatched" | "progress";
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface EpisodeFilters {
  seasonNumber?: number;
  watched?: boolean;
  search?: string;
  sortBy?: "episodeNumber" | "airDate";
  sortOrder?: "asc" | "desc";
}
