import { PrismaClient, Show, ShowStatus, ShowType } from "@prisma/client";
import {
  CreateShowRequest,
  UpdateShowRequest,
  ShowFilters,
  ShowWithProgress,
} from "../types";

const prisma = new PrismaClient();

export class ShowService {
  async getAllShows(filters: ShowFilters = {}): Promise<ShowWithProgress[]> {
    const {
      status,
      type,
      search,
      sortBy = "title",
      sortOrder = "asc",
      limit = 50,
      offset = 0,
    } = filters;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const orderBy: any = {};
    switch (sortBy) {
      case "title":
        orderBy.title = sortOrder;
        break;
      case "rating":
        // Note: Rating would need to be added to the schema
        orderBy.createdAt = sortOrder;
        break;
      case "lastWatched":
        orderBy.updatedAt = sortOrder;
        break;
      case "progress":
        // Note: Progress calculation would need custom logic
        orderBy.createdAt = sortOrder;
        break;
      default:
        orderBy.title = sortOrder;
    }

    return await prisma.show.findMany({
      where,
      orderBy,
      take: limit,
      skip: offset,
      include: {
        episodes: {
          orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
        },
        progress: true,
        _count: {
          select: {
            episodes: true,
            progress: true,
          },
        },
      },
    });
  }

  async getShowById(id: string): Promise<ShowWithProgress | null> {
    return await prisma.show.findUnique({
      where: { id },
      include: {
        episodes: {
          orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
        },
        progress: true,
        _count: {
          select: {
            episodes: true,
            progress: true,
          },
        },
      },
    });
  }

  async createShow(data: CreateShowRequest): Promise<Show> {
    return await prisma.show.create({
      data: {
        title: data.title,
        description: data.description,
        posterPath: data.posterPath,
        tmdbId: data.tmdbId,
        type: data.type || "TV_SHOW",
        status: data.status || "WATCHING",
      },
    });
  }

  async updateShow(id: string, data: UpdateShowRequest): Promise<Show> {
    return await prisma.show.update({
      where: { id },
      data,
    });
  }

  async deleteShow(id: string): Promise<Show> {
    return await prisma.show.delete({
      where: { id },
    });
  }

  async updateShowStatus(id: string, status: ShowStatus): Promise<Show> {
    return await prisma.show.update({
      where: { id },
      data: { status },
    });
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

  async getShowProgress(
    id: string
  ): Promise<{ watched: number; total: number; percentage: number }> {
    const show = await prisma.show.findUnique({
      where: { id },
      include: {
        episodes: true,
        progress: {
          where: { watched: true },
        },
      },
    });

    if (!show) {
      throw new Error("Show not found");
    }

    const totalEpisodes = show.episodes.length;
    const watchedEpisodes = show.progress.length;
    const percentage =
      totalEpisodes > 0
        ? Math.round((watchedEpisodes / totalEpisodes) * 100)
        : 0;

    return {
      watched: watchedEpisodes,
      total: totalEpisodes,
      percentage,
    };
  }

  async getRandomShow(): Promise<ShowWithProgress | null> {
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
}
