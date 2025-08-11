import { ShowStatus, ShowType } from "@prisma/client";

export const formatDate = (date: Date): string => {
  return date.toISOString().split("T")[0];
};

export const calculateProgress = (watched: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((watched / total) * 100);
};

export const getStatusColor = (status: ShowStatus): string => {
  switch (status) {
    case "WATCHING":
      return "blue";
    case "COMPLETED":
      return "green";
    case "PLAN_TO_WATCH":
      return "orange";
    case "DROPPED":
      return "red";
    default:
      return "grey";
  }
};

export const getStatusLabel = (status: ShowStatus): string => {
  switch (status) {
    case "WATCHING":
      return "Watching";
    case "COMPLETED":
      return "Completed";
    case "PLAN_TO_WATCH":
      return "Plan to Watch";
    case "DROPPED":
      return "Dropped";
    default:
      return status;
  }
};

export const getTypeLabel = (type: ShowType): string => {
  switch (type) {
    case "TV_SHOW":
      return "TV Show";
    case "MOVIE":
      return "Movie";
    default:
      return type;
  }
};

export const sanitizeSearchQuery = (query: string): string => {
  return query.trim().toLowerCase();
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

export const paginateResults = <T>(
  items: T[],
  page: number = 1,
  limit: number = 10
): {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
} => {
  const total = items.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paginatedItems = items.slice(offset, offset + limit);

  return {
    items: paginatedItems,
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
