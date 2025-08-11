import { Request, Response } from "express";
import { SuggestionService } from "../services/suggestionService";
import { SuggestionRequest, ApiResponse } from "../types";

const suggestionService = new SuggestionService();

export class SuggestionController {
  async getSuggestion(req: Request, res: Response): Promise<void> {
    try {
      const filters: SuggestionRequest = {
        mealTime: req.query.mealTime as any,
        genre: req.query.genre as string,
        duration: req.query.duration as any,
        mood: req.query.mood ? parseInt(req.query.mood as string) : undefined,
      };

      const suggestion = await suggestionService.getSuggestion(filters);

      if (!suggestion) {
        const response: ApiResponse = {
          success: false,
          error: "No shows available for suggestions",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: suggestion,
      };

      res.json(response);
    } catch (error) {
      console.error("Error getting suggestion:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to get suggestion",
      };
      res.status(500).json(response);
    }
  }

  async getRandomPick(req: Request, res: Response): Promise<void> {
    try {
      const show = await suggestionService.getRandomPick();

      if (!show) {
        const response: ApiResponse = {
          success: false,
          error: "No shows available for random pick",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: {
          show,
          reason: "Random selection from your watching list",
        },
      };

      res.json(response);
    } catch (error) {
      console.error("Error getting random pick:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to get random pick",
      };
      res.status(500).json(response);
    }
  }

  async getShowsByStatus(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.params;

      if (!status) {
        const response: ApiResponse = {
          success: false,
          error: "Status is required",
        };
        res.status(400).json(response);
        return;
      }

      const shows = await suggestionService.getShowsByStatus(status as any);

      const response: ApiResponse = {
        success: true,
        data: shows,
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching shows by status:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to fetch shows by status",
      };
      res.status(500).json(response);
    }
  }
}
