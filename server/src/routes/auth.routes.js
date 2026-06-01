import { Router } from "express";
import {
  csrf,
  login,
  logout,
  me,
  register,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.js";
import { csrfProtection } from "../middleware/csrf.js";

const router = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Регистрация нового пользователя
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username: { type: string, minLength: 3, example: ivan }
 *               email:    { type: string, format: email, example: ivan@example.com }
 *               password: { type: string, minLength: 6, example: secret123 }
 *     responses:
 *       201: { description: Пользователь создан, выданы cookie сессии }
 *       400: { description: Ошибка валидации }
 *       409: { description: Логин или email уже заняты }
 */
router.post("/register", register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Вход пользователя (выдаёт httpOnly-cookie с JWT)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username: { type: string, example: admin }
 *               password: { type: string, example: admin123 }
 *     responses:
 *       200: { description: Успешный вход }
 *       400: { description: Ошибка валидации }
 *       401: { description: Неверный логин или пароль }
 */
router.post("/login", login);

/**
 * @openapi
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Выход (очистка cookie сессии)
 *     responses:
 *       204: { description: Сессия завершена }
 *       403: { description: Ошибка CSRF }
 */
router.post("/logout", authenticate, csrfProtection, logout);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Текущий пользователь
 *     responses:
 *       200: { description: Данные пользователя }
 *       401: { description: Не авторизован }
 */
router.get("/me", authenticate, me);

/**
 * @openapi
 * /api/auth/csrf:
 *   get:
 *     tags: [Auth]
 *     summary: Получить/инициализировать CSRF-токен
 *     responses:
 *       200: { description: CSRF-токен }
 */
router.get("/csrf", csrf);

export default router;
