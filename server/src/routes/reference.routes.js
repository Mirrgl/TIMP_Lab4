import { Router } from "express";
import {
  getEvents,
  getFilters,
  getSources,
} from "../controllers/reference.controller.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

/**
 * @openapi
 * /api/reference/events:
 *   get:
 *     tags: [Reference]
 *     summary: Список мероприятий (для выпадающих списков)
 *     responses:
 *       200: { description: Мероприятия }
 *       401: { description: Не авторизован }
 */
router.get("/events", getEvents);

/**
 * @openapi
 * /api/reference/sources:
 *   get:
 *     tags: [Reference]
 *     summary: Список источников инцидентов
 *     responses:
 *       200: { description: Источники }
 *       401: { description: Не авторизован }
 */
router.get("/sources", getSources);

/**
 * @openapi
 * /api/reference/filters:
 *   get:
 *     tags: [Reference]
 *     summary: Допустимые значения фильтров (состояния, степени угрозы)
 *     responses:
 *       200: { description: Значения фильтров }
 */
router.get("/filters", getFilters);

export default router;
