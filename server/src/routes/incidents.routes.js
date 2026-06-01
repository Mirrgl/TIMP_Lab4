import { Router } from "express";
import {
  create,
  getOne,
  list,
  remove,
  update,
} from "../controllers/incidents.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";

const router = Router();

// Все маршруты инцидентов требуют авторизации.
router.use(authenticate);

/**
 * @openapi
 * /api/incidents:
 *   get:
 *     tags: [Incidents]
 *     summary: Список инцидентов (пагинация + фильтрация + сортировка)
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, default: 10, maximum: 100 } }
 *       - { in: query, name: search, schema: { type: string }, description: Поиск по описанию/типу }
 *       - { in: query, name: state, schema: { type: string }, description: Фильтр по состоянию }
 *       - { in: query, name: threatLevel, schema: { type: string }, description: Фильтр по степени угрозы }
 *       - { in: query, name: eventId, schema: { type: integer } }
 *       - { in: query, name: sourceId, schema: { type: integer } }
 *       - { in: query, name: sort, schema: { type: string, enum: [id, datetime, threatLevel, state, type] } }
 *       - { in: query, name: order, schema: { type: string, enum: [asc, desc] } }
 *     responses:
 *       200: { description: Страница инцидентов с метаданными пагинации }
 *       401: { description: Не авторизован }
 */
router.get("/", list);

/**
 * @openapi
 * /api/incidents/{id}:
 *   get:
 *     tags: [Incidents]
 *     summary: Получить инцидент по id
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Инцидент }
 *       404: { description: Не найден }
 */
router.get("/:id", getOne);

/**
 * @openapi
 * /api/incidents:
 *   post:
 *     tags: [Incidents]
 *     summary: Создать инцидент (только admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/IncidentInput' }
 *     responses:
 *       201: { description: Создан }
 *       400: { description: Ошибка валидации }
 *       401: { description: Не авторизован }
 *       403: { description: Нет прав (нужна роль admin) или ошибка CSRF }
 */
router.post("/", requireAdmin, csrfProtection, create);

/**
 * @openapi
 * /api/incidents/{id}:
 *   put:
 *     tags: [Incidents]
 *     summary: Обновить инцидент (только admin)
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/IncidentInput' }
 *     responses:
 *       200: { description: Обновлён }
 *       400: { description: Ошибка валидации }
 *       403: { description: Нет прав или ошибка CSRF }
 *       404: { description: Не найден }
 */
router.put("/:id", requireAdmin, csrfProtection, update);

/**
 * @openapi
 * /api/incidents/{id}:
 *   delete:
 *     tags: [Incidents]
 *     summary: Удалить инцидент (только admin)
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       204: { description: Удалён }
 *       403: { description: Нет прав или ошибка CSRF }
 *       404: { description: Не найден }
 */
router.delete("/:id", requireAdmin, csrfProtection, remove);

export default router;
