import { PrismaClient, Episode } from "@prisma/client";
import {
  CreateEpisodeRequest,
  UpdateEpisodeRequest,
  EpisodeFilters,
  EpisodeWithProgress,
} from "../types";

const prisma = new PrismaClient();

export class EpisodeService {
  async getEpisodesByShowId(
    showId: string,
    filters: EpisodeFilters = {}
  ): Promise<EpisodeWithProgress[]> {
    const {
      seasonNumber,
      watched,
      search,
      sortBy = "episodeNumber",
      sortOrder = "asc",
    } = filters;

    const where: any = { showId };

    if (seasonNumber) {
      where.seasonNumber = seasonNumber;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const orderBy: any = {};
    switch (sortBy) {
      case "episodeNumber":
        orderBy.episodeNumber = sortOrder;
        break;
      case "airDate":
        orderBy.airDate = sortOrder;
        break;
      default:
        orderBy.episodeNumber = sortOrder;
    }

    const episodes = await prisma.episode.findMany({
      where,
      orderBy,
      include: {
        progress: true,
      },
    });

    // Filter by watched status if specified
    if (watched !== undefined) {
      return episodes.filter((episode) => {
        const hasWatchedProgress = episode.progress.some((p) => p.watched);
        return watched ? hasWatchedProgress : !hasWatchedProgress;
      });
    }

    return episodes;
  }

  async getEpisodeById(id: string): Promise<EpisodeWithProgress | null> {
    return await prisma.episode.findUnique({
      where: { id },
      include: {
        progress: true,
      },
    });
  }

  async createEpisode(data: CreateEpisodeRequest): Promise<Episode> {
    return await prisma.episode.create({
      data: {
        title: data.title,
        episodeNumber: data.episodeNumber,
        seasonNumber: data.seasonNumber,
        description: data.description,
        airDate: data.airDate,
        tmdbId: data.tmdbId,
        showId: data.showId,
      },
    });
  }

  async updateEpisode(
    id: string,
    data: UpdateEpisodeRequest
  ): Promise<Episode> {
    return await prisma.episode.update({
      where: { id },
      data,
    });
  }

  async deleteEpisode(id: string): Promise<Episode> {
    return await prisma.episode.delete({
      where: { id },
    });
  }

  async getNextUnwatchedEpisode(showId: string): Promise<Episode | null> {
    const episodes = await prisma.episode.findMany({
      where: { showId },
      orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
      include: {
        progress: true,
      },
    });

    return (
      episodes.find((episode) => !episode.progress.some((p) => p.watched)) ||
      null
    );
  }

  async getLastWatchedEpisode(showId: string): Promise<Episode | null> {
    const episodes = await prisma.episode.findMany({
      where: { showId },
      orderBy: [{ seasonNumber: "asc" }, { episodeNumber: "asc" }],
      include: {
        progress: {
          where: { watched: true },
          orderBy: { watchedAt: "desc" },
        },
      },
    });

    const lastWatched = episodes.find((episode) => episode.progress.length > 0);

    return lastWatched || null;
  }

  async markEpisodeWatched(episodeId: string): Promise<void> {
    await prisma.userProgress.upsert({
      where: {
        showId_episodeId: {
          showId: "", // This will be set by the progress service
          episodeId,
        },
      },
      update: {
        watched: true,
        watchedAt: new Date(),
      },
      create: {
        showId: "", // This will be set by the progress service
        episodeId,
        watched: true,
        watchedAt: new Date(),
      },
    });
  }

  async markEpisodeUnwatched(episodeId: string): Promise<void> {
    await prisma.userProgress.updateMany({
      where: { episodeId },
      data: {
        watched: false,
        watchedAt: null,
      },
    });
  }
}
