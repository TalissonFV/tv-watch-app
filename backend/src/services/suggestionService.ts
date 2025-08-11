import { PrismaClient, ShowStatus } from "@prisma/client";
import {
  SuggestionRequest,
  SuggestionResponse,
  ShowWithProgress,
} from "../types";

const prisma = new PrismaClient();

export class SuggestionService {
  async getSuggestion(
    filters: SuggestionRequest = {}
  ): Promise<SuggestionResponse | null> {
    const { mealTime, genre, duration, mood } = filters;

    // Get all shows with episodes and progress
    const shows = await prisma.show.findMany({
      where: { status: "WATCHING" },
      include: {
        episodes: {
          orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
        },
        progress: true,
      },
    });

    if (shows.length === 0) {
      return null;
    }

    // Filter shows based on criteria
    let filteredShows = shows;

    // Filter by meal time preferences
    if (mealTime) {
      filteredShows = this.filterByMealTime(filteredShows, mealTime);
    }

    // Filter by mood
    if (mood !== undefined) {
      filteredShows = this.filterByMood(filteredShows, mood);
    }

    // Filter by duration (episode length)
    if (duration) {
      filteredShows = this.filterByDuration(filteredShows, duration);
    }

    // If no shows match criteria, use all shows
    if (filteredShows.length === 0) {
      filteredShows = shows;
    }

    // Select a random show from filtered results
    const randomIndex = Math.floor(Math.random() * filteredShows.length);
    const selectedShow = filteredShows[randomIndex];

    // Generate reason for suggestion
    const reason = this.generateReason(selectedShow, filters);

    return {
      show: selectedShow,
      reason,
      mealTime,
    };
  }

  private filterByMealTime(
    shows: ShowWithProgress[],
    mealTime: string
  ): ShowWithProgress[] {
    // This is a simplified filter - in a real app, you'd have more sophisticated logic
    switch (mealTime) {
      case "breakfast":
        // Prefer light, feel-good shows for breakfast
        return shows.filter(
          (show) =>
            show.title.toLowerCase().includes("comedy") ||
            show.title.toLowerCase().includes("sitcom") ||
            show.type === "TV_SHOW"
        );
      case "lunch":
        // Prefer medium-length shows for lunch
        return shows.filter(
          (show) =>
            show.episodes.length > 0 && show.episodes[0].episodeNumber <= 30 // Assuming episode numbers indicate length
        );
      case "dinner":
        // Prefer longer, more engaging shows for dinner
        return shows.filter(
          (show) =>
            show.episodes.length > 0 && show.episodes[0].episodeNumber > 30
        );
      case "snack":
        // Prefer short episodes for snacks
        return shows.filter(
          (show) =>
            show.episodes.length > 0 && show.episodes[0].episodeNumber <= 20
        );
      default:
        return shows;
    }
  }

  private filterByMood(
    shows: ShowWithProgress[],
    mood: number
  ): ShowWithProgress[] {
    // mood: 1-10 scale where 1 = light/fun, 10 = dark/serious
    if (mood <= 3) {
      // Prefer light, comedic shows
      return shows.filter(
        (show) =>
          show.title.toLowerCase().includes("comedy") ||
          show.title.toLowerCase().includes("sitcom") ||
          show.type === "TV_SHOW"
      );
    } else if (mood >= 7) {
      // Prefer dramatic, serious shows
      return shows.filter(
        (show) =>
          show.title.toLowerCase().includes("drama") ||
          show.title.toLowerCase().includes("thriller") ||
          show.type === "MOVIE"
      );
    }
    // For middle mood (4-6), return all shows
    return shows;
  }

  private filterByDuration(
    shows: ShowWithProgress[],
    duration: string
  ): ShowWithProgress[] {
    switch (duration) {
      case "short":
        return shows.filter(
          (show) =>
            show.episodes.length > 0 && show.episodes[0].episodeNumber <= 25
        );
      case "medium":
        return shows.filter(
          (show) =>
            show.episodes.length > 0 &&
            show.episodes[0].episodeNumber > 25 &&
            show.episodes[0].episodeNumber <= 45
        );
      case "long":
        return shows.filter(
          (show) =>
            show.episodes.length > 0 && show.episodes[0].episodeNumber > 45
        );
      default:
        return shows;
    }
  }

  private generateReason(
    show: ShowWithProgress,
    filters: SuggestionRequest
  ): string {
    const reasons = [];

    if (filters.mealTime) {
      const mealReasons = {
        breakfast: "Perfect light entertainment for breakfast",
        lunch: "Great for a lunch break",
        dinner: "Perfect for dinner viewing",
        snack: "Quick episode for a snack break",
      };
      reasons.push(mealReasons[filters.mealTime as keyof typeof mealReasons]);
    }

    if (filters.mood !== undefined) {
      if (filters.mood <= 3) {
        reasons.push("Light and fun mood");
      } else if (filters.mood >= 7) {
        reasons.push("Engaging and serious content");
      }
    }

    if (filters.duration) {
      const durationReasons = {
        short: "Short episodes for quick viewing",
        medium: "Medium-length episodes",
        long: "Longer episodes for extended viewing",
      };
      reasons.push(
        durationReasons[filters.duration as keyof typeof durationReasons]
      );
    }

    if (reasons.length === 0) {
      reasons.push("Random selection from your watching list");
    }

    return reasons.join(" • ");
  }

  async getRandomPick(): Promise<ShowWithProgress | null> {
    const shows = await prisma.show.findMany({
      where: { status: "WATCHING" },
      include: {
        episodes: {
          orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
        },
        progress: true,
      },
    });

    if (shows.length === 0) {
      return null;
    }

    const randomIndex = Math.floor(Math.random() * shows.length);
    return shows[randomIndex];
  }

  async getShowsByStatus(status: ShowStatus): Promise<ShowWithProgress[]> {
    return await prisma.show.findMany({
      where: { status },
      include: {
        episodes: {
          orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
        },
        progress: true,
      },
    });
  }
}
