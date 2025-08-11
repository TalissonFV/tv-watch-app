const TMDB_BASE_URL = import.meta.env.VITE_TMDB_BASE_URL || "";
const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || "";

export interface TMDBShow {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string;
  backdrop_path?: string;
  overview?: string;
  first_air_date?: string;
  release_date?: string;
  media_type: "tv" | "movie";
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
}

export interface TMDBSearchResponse {
  page: number;
  results: TMDBShow[];
  total_pages: number;
  total_results: number;
}

export interface TMDBShowDetails extends TMDBShow {
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  genres?: Array<{ id: number; name: string }>;
  status?: string;
  type?: string;
}

class TMDBService {
  private async makeRequest(
    endpoint: string,
    params: Record<string, any> = {}
  ): Promise<any> {
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);

    // Add API key
    url.searchParams.set("api_key", TMDB_API_KEY);

    // Add other parameters
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, value.toString());
      }
    });

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(
        `TMDB API error: ${response.status} ${response.statusText}`
      );
    }

    return response.json();
  }

  async searchShows(
    query: string,
    page: number = 1
  ): Promise<TMDBSearchResponse> {
    return this.makeRequest("/search/multi", {
      query,
      page,
      include_adult: false,
      language: "en-US",
    });
  }

  async searchTVShows(
    query: string,
    page: number = 1
  ): Promise<TMDBSearchResponse> {
    return this.makeRequest("/search/tv", {
      query,
      page,
      include_adult: false,
      language: "en-US",
    });
  }

  async searchMovies(
    query: string,
    page: number = 1
  ): Promise<TMDBSearchResponse> {
    return this.makeRequest("/search/movie", {
      query,
      page,
      include_adult: false,
      language: "en-US",
    });
  }

  async getShowDetails(
    showId: number,
    mediaType: "tv" | "movie" = "tv"
  ): Promise<TMDBShowDetails> {
    return this.makeRequest(`/${mediaType}/${showId}`);
  }

  async getShowEpisodes(
    showId: number,
    seasonNumber: number = 1
  ): Promise<any> {
    return this.makeRequest(`/tv/${showId}/season/${seasonNumber}`);
  }

  async getPopularShows(page: number = 1): Promise<TMDBSearchResponse> {
    return this.makeRequest("/tv/popular", {
      page,
      language: "en-US",
    });
  }

  async getTrendingShows(
    timeWindow: "day" | "week" = "week"
  ): Promise<TMDBSearchResponse> {
    return this.makeRequest("/trending/tv/week", {
      time_window: timeWindow,
    });
  }

  getImageUrl(
    posterPath: string | null | undefined,
    size:
      | "w92"
      | "w154"
      | "w185"
      | "w342"
      | "w500"
      | "w780"
      | "original" = "w500"
  ): string {
    if (!posterPath) {
      return "/placeholder-show.jpg";
    }
    return `https://image.tmdb.org/t/p/${size}${posterPath}`;
  }

  getBackdropUrl(
    backdropPath: string | null | undefined,
    size: "w300" | "w780" | "w1280" | "original" = "w1280"
  ): string {
    if (!backdropPath) {
      return "/placeholder-backdrop.jpg";
    }
    return `https://image.tmdb.org/t/p/${size}${backdropPath}`;
  }
}

export const tmdbService = new TMDBService();
