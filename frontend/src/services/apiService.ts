const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export interface Show {
  id: string;
  title: string;
  description?: string;
  posterPath?: string;
  tmdbId?: number;
  type?: "TV_SHOW" | "MOVIE";
  status?: "WATCHING" | "COMPLETED" | "DROPPED" | "PLAN_TO_WATCH";
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateShowRequest {
  title: string;
  description?: string;
  posterPath?: string;
  tmdbId?: number;
  type?: "TV_SHOW" | "MOVIE";
  status?: "WATCHING" | "COMPLETED" | "DROPPED" | "PLAN_TO_WATCH";
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`;

    const defaultOptions: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, defaultOptions);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  // Shows API
  async getShows(params?: Record<string, any>): Promise<Show[]> {
    const queryString = params ? new URLSearchParams(params).toString() : "";
    const endpoint = `/shows${queryString ? `?${queryString}` : ""}`;
    const response = await this.makeRequest<Show[]>(endpoint);
    return response.data || [];
  }

  async getShowById(id: string): Promise<Show | null> {
    const response = await this.makeRequest<Show>(`/shows/${id}`);
    return response.data || null;
  }

  async createShow(showData: CreateShowRequest): Promise<Show> {
    const response = await this.makeRequest<Show>("/shows", {
      method: "POST",
      body: JSON.stringify(showData),
    });
    return response.data!;
  }

  async updateShow(
    id: string,
    showData: Partial<CreateShowRequest>
  ): Promise<Show> {
    const response = await this.makeRequest<Show>(`/shows/${id}`, {
      method: "PUT",
      body: JSON.stringify(showData),
    });
    return response.data!;
  }

  async deleteShow(id: string): Promise<void> {
    await this.makeRequest(`/shows/${id}`, {
      method: "DELETE",
    });
  }

  async updateShowStatus(id: string, status: Show["status"]): Promise<Show> {
    const response = await this.makeRequest<Show>(`/shows/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    return response.data!;
  }

  // Suggestions API
  async getSuggestion(params?: Record<string, any>): Promise<any> {
    const queryString = params ? new URLSearchParams(params).toString() : "";
    const endpoint = `/suggestions${queryString ? `?${queryString}` : ""}`;
    const response = await this.makeRequest(endpoint);
    return response.data;
  }

  async getRandomPick(): Promise<any> {
    const response = await this.makeRequest("/suggestions/random");
    return response.data;
  }
}

export const apiService = new ApiService();
