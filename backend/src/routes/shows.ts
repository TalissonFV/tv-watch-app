import { Router } from "express";
import { ShowController } from "../controllers/showController";

const router: Router = Router();
const showController = new ShowController();

// GET /api/shows - Get all shows with optional filters
router.get("/", showController.getAllShows);

// GET /api/shows/:id - Get show by ID
router.get("/:id", showController.getShowById);

// POST /api/shows - Create a new show
router.post("/", showController.createShow);

// PUT /api/shows/:id - Update a show
router.put("/:id", showController.updateShow);

// DELETE /api/shows/:id - Delete a show
router.delete("/:id", showController.deleteShow);

// PATCH /api/shows/:id/status - Update show status
router.patch("/:id/status", showController.updateShowStatus);

// GET /api/shows/:id/progress - Get show progress
router.get("/:id/progress", showController.getShowProgress);

// GET /api/shows/random - Get random show
router.get("/random/pick", showController.getRandomShow);

export default router;
