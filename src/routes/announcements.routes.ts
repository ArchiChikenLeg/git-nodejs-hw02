import { Router } from "express";
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncement,
  listAnnouncements,
  updateAnnouncement,
} from "../controllers/announcements.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.ts";
import {
  announcementCreateSchema,
  announcementParamsSchema,
  announcementQuerySchema,
  announcementUpdateSchema,
} from "../validators/announcements.validator.ts";

const router = Router();

router.get("/", validateQuery(announcementQuerySchema), listAnnouncements);
router.get("/:id", validateParams(announcementParamsSchema), getAnnouncement);
router.post("/", authenticate, validateBody(announcementCreateSchema), createAnnouncement);
router.patch(
  "/:id",
  authenticate,
  validateParams(announcementParamsSchema),
  validateBody(announcementUpdateSchema),
  updateAnnouncement,
);
router.delete("/:id", authenticate, validateParams(announcementParamsSchema), deleteAnnouncement);

export default router;
