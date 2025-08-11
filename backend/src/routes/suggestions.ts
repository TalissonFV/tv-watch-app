import { Router } from "express";
import { SuggestionController } from "../controllers/suggestionController";

const router: Router = Router();
const suggestionController = new SuggestionController();

// GET /api/suggestions - Get smart suggestion
router.get("/", suggestionController.getSuggestion);

// GET /api/suggestions/random - Get random pick
router.get("/random", suggestionController.getRandomPick);

// GET /api/suggestions/status/:status - Get shows by status
router.get("/status/:status", suggestionController.getShowsByStatus);

export default router;
