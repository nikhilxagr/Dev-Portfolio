import { Router } from "express";
import { body, param } from "express-validator";
import {
  createProject,
  deleteProject,
  getProjectBySlug,
  getProjects,
  updateProject,
} from "../controllers/projectController.js";
import validateRequest from "../middleware/validateRequest.js";
import adminAuthMiddleware from "../middleware/adminAuthMiddleware.js";
import { publicReadLimiter } from "../middleware/rateLimiter.js";
import { toSlug } from "../utils/seoHelpers.js";

const router = Router();

const imageUrlValidation = body("imageUrl")
  .optional({ values: "falsy" })
  .trim()
  .custom((value) => value.startsWith("/") || /^https?:\/\/.+/i.test(value))
  .withMessage("Image URL must be an absolute URL or root-relative path");

const projectValidation = [
  body("title")
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage("Title must be 3-120 characters"),
  body("description")
    .trim()
    .isLength({ min: 15, max: 800 })
    .withMessage("Description must be 15-800 characters"),
  body("category")
    .isIn(["Full Stack", "Web Dev", "Cyber Security", "AI", "Python"])
    .withMessage("Invalid category"),
  body("techStack")
    .isArray({ min: 1 })
    .withMessage("Tech stack must be a non-empty array"),
  body("featured")
    .optional()
    .isBoolean()
    .withMessage("Featured must be boolean"),
  body("status")
    .optional()
    .isIn(["published", "draft"])
    .withMessage("Invalid status"),
  body("slug")
    .optional({ values: "falsy" })
    .trim()
    .customSanitizer(toSlug)
    .isLength({ max: 160 })
    .withMessage("Slug must be 160 characters or fewer")
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage("Slug may only contain lowercase letters, numbers, and hyphens"),
  body("seoTitle")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 160 })
    .withMessage("SEO title must be 160 characters or fewer"),
  body("metaDescription")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 320 })
    .withMessage("Meta description must be 320 characters or fewer"),
  imageUrlValidation,
];

router.get("/", publicReadLimiter, getProjects);
router.get("/:slug", publicReadLimiter, getProjectBySlug);

router.post(
  "/",
  adminAuthMiddleware,
  projectValidation,
  validateRequest,
  createProject,
);

router.put(
  "/:id",
  adminAuthMiddleware,
  [
    param("id").trim().notEmpty().withMessage("Project id or slug is required"),
    ...projectValidation,
  ],
  validateRequest,
  updateProject,
);

router.delete(
  "/:id",
  adminAuthMiddleware,
  [param("id").trim().notEmpty().withMessage("Project id or slug is required")],
  validateRequest,
  deleteProject,
);

export default router;
