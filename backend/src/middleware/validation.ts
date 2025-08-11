import { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../types";

export const validateShowData = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    const response: ApiResponse = {
      success: false,
      error: "Title is required and must be a non-empty string",
    };
    res.status(400).json(response);
    return;
  }

  next();
};

export const validateShowId = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { id } = req.params;

  if (!id || typeof id !== "string" || id.trim().length === 0) {
    const response: ApiResponse = {
      success: false,
      error: "Valid show ID is required",
    };
    res.status(400).json(response);
    return;
  }

  next();
};

export const validateStatus = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { status } = req.body;
  const validStatuses = ["WATCHING", "COMPLETED", "DROPPED", "PLAN_TO_WATCH"];

  if (!status || !validStatuses.includes(status)) {
    const response: ApiResponse = {
      success: false,
      error:
        "Valid status is required (WATCHING, COMPLETED, DROPPED, PLAN_TO_WATCH)",
    };
    res.status(400).json(response);
    return;
  }

  next();
};

export const validatePagination = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { limit, offset } = req.query;

  if (
    limit &&
    (isNaN(Number(limit)) || Number(limit) < 1 || Number(limit) > 100)
  ) {
    const response: ApiResponse = {
      success: false,
      error: "Limit must be a number between 1 and 100",
    };
    res.status(400).json(response);
    return;
  }

  if (offset && (isNaN(Number(offset)) || Number(offset) < 0)) {
    const response: ApiResponse = {
      success: false,
      error: "Offset must be a non-negative number",
    };
    res.status(400).json(response);
    return;
  }

  next();
};
