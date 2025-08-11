import { PrismaClient, UserProgress } from "@prisma/client";
import { UpdateProgressRequest } from "../types";

const prisma = new PrismaClient();

export class ProgressService {
  async getProgressByShowId(showId: string): Promise<UserProgress[]> {
    return await prisma.userProgress.findMany({
      where: { showId },
      include: {
        episode: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  }

  async getProgressByEpisodeId(
    episodeId: string
  ): Promise<UserProgress | null> {
    return await prisma.userProgress.findFirst({
      where: { episodeId },
      include: {
        episode: true,
        show: true,
      },
    });
  }

  async updateProgress(
    showId: string,
    data: UpdateProgressRequest
  ): Promise<UserProgress> {
    const { watched, episodeId } = data;

    return await prisma.userProgress.upsert({
      where: {
        showId_episodeId: {
          showId,
          episodeId: episodeId || "",
        },
      },
      update: {
        watched,
        watchedAt: watched ? new Date() : null,
      },
      create: {
        showId,
        episodeId: episodeId || null,
        watched,
        watchedAt: watched ? new Date() : null,
      },
    });
  }

  async markEpisodeWatched(
    showId: string,
    episodeId: string
  ): Promise<UserProgress> {
    return await this.updateProgress(showId, {
      watched: true,
      episodeId,
    });
  }

  async markEpisodeUnwatched(
    showId: string,
    episodeId: string
  ): Promise<UserProgress> {
    return await this.updateProgress(showId, {
      watched: false,
      episodeId,
    });
  }

  async getWatchedEpisodes(showId: string): Promise<UserProgress[]> {
    return await prisma.userProgress.findMany({
      where: {
        showId,
        watched: true,
      },
      include: {
        episode: true,
      },
      orderBy: {
        watchedAt: "desc",
      },
    });
  }

  async getUnwatchedEpisodes(showId: string): Promise<UserProgress[]> {
    return await prisma.userProgress.findMany({
      where: {
        showId,
        watched: false,
      },
      include: {
        episode: true,
      },
    });
  }

  async getProgressStats(showId: string): Promise<{
    totalEpisodes: number;
    watchedEpisodes: number;
    unwatchedEpisodes: number;
    progressPercentage: number;
    lastWatchedAt?: Date;
  }> {
    const [totalEpisodes, watchedProgress, lastWatched] = await Promise.all([
      prisma.episode.count({ where: { showId } }),
      prisma.userProgress.count({
        where: {
          showId,
          watched: true,
        },
      }),
      prisma.userProgress.findFirst({
        where: {
          showId,
          watched: true,
        },
        orderBy: {
          watchedAt: "desc",
        },
      }),
    ]);

    const progressPercentage =
      totalEpisodes > 0
        ? Math.round((watchedProgress / totalEpisodes) * 100)
        : 0;

    return {
      totalEpisodes,
      watchedEpisodes: watchedProgress,
      unwatchedEpisodes: totalEpisodes - watchedProgress,
      progressPercentage,
      lastWatchedAt: lastWatched?.watchedAt || undefined,
    };
  }

  async deleteProgress(showId: string, episodeId?: string): Promise<void> {
    const where: any = { showId };
    if (episodeId) {
      where.episodeId = episodeId;
    }

    await prisma.userProgress.deleteMany({ where });
  }
}
