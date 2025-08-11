import { Request, Response } from "express";
import { ShowService } from "../services/showService";
import {
  ShowFilters,
  CreateShowRequest,
  UpdateShowRequest,
  ApiResponse,
} from "../types";

const showService = new ShowService();

export class ShowController {
  async getAllShows(req: Request, res: Response): Promise<void> {
    try {
      const filters: ShowFilters = {
        status: req.query.status as any,
        type: req.query.type as any,
        search: req.query.search as string,
        sortBy: req.query.sortBy as any,
        sortOrder: req.query.sortOrder as any,
        limit: req.query.limit
          ? parseInt(req.query.limit as string)
          : undefined,
        offset: req.query.offset
          ? parseInt(req.query.offset as string)
          : undefined,
      };

      const shows = await showService.getAllShows(filters);

      const response: ApiResponse = {
        success: true,
        data: shows,
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching shows:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to fetch shows",
      };
      res.status(500).json(response);
    }
  }

  async getShowById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const show = await showService.getShowById(id);

      if (!show) {
        const response: ApiResponse = {
          success: false,
          error: "Show not found",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: show,
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching show:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to fetch show",
      };
      res.status(500).json(response);
    }
  }

  async createShow(req: Request, res: Response): Promise<void> {
    try {
      const showData: CreateShowRequest = req.body;

      if (!showData.title) {
        const response: ApiResponse = {
          success: false,
          error: "Title is required",
        };
        res.status(400).json(response);
        return;
      }

      const show = await showService.createShow(showData);

      const response: ApiResponse = {
        success: true,
        data: show,
        message: "Show created successfully",
      };

      res.status(201).json(response);
    } catch (error) {
      console.error("Error creating show:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to create show",
      };
      res.status(500).json(response);
    }
  }

  async updateShow(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData: UpdateShowRequest = req.body;

      const show = await showService.updateShow(id, updateData);

      const response: ApiResponse = {
        success: true,
        data: show,
        message: "Show updated successfully",
      };

      res.json(response);
    } catch (error) {
      console.error("Error updating show:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to update show",
      };
      res.status(500).json(response);
    }
  }

  async deleteShow(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await showService.deleteShow(id);

      const response: ApiResponse = {
        success: true,
        message: "Show deleted successfully",
      };

      res.json(response);
    } catch (error) {
      console.error("Error deleting show:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to delete show",
      };
      res.status(500).json(response);
    }
  }

  async updateShowStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        const response: ApiResponse = {
          success: false,
          error: "Status is required",
        };
        res.status(400).json(response);
        return;
      }

      const show = await showService.updateShowStatus(id, status);

      const response: ApiResponse = {
        success: true,
        data: show,
        message: "Show status updated successfully",
      };

      res.json(response);
    } catch (error) {
      console.error("Error updating show status:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to update show status",
      };
      res.status(500).json(response);
    }
  }

  async getShowProgress(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const progress = await showService.getShowProgress(id);

      const response: ApiResponse = {
        success: true,
        data: progress,
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching show progress:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to fetch show progress",
      };
      res.status(500).json(response);
    }
  }

  async getRandomShow(req: Request, res: Response): Promise<void> {
    try {
      const show = await showService.getRandomShow();

      if (!show) {
        const response: ApiResponse = {
          success: false,
          error: "No shows available for random selection",
        };
        res.status(404).json(response);
        return;
      }

      const response: ApiResponse = {
        success: true,
        data: show,
      };

      res.json(response);
    } catch (error) {
      console.error("Error getting random show:", error);
      const response: ApiResponse = {
        success: false,
        error: "Failed to get random show",
      };
      res.status(500).json(response);
    }
  }
}
