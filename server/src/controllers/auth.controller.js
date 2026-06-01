import {
  createUser,
  findByEmail,
  findById,
  findByUsername,
} from "../models/user.model.js";
import {
  CSRF_COOKIE,
  TOKEN_COOKIE,
  authCookieOptions,
  csrfCookieOptions,
  generateCsrfToken,
  hashPassword,
  sessionMaxAgeMs,
  signToken,
  verifyPassword,
} from "../utils/auth.js";
import { asyncHandler, conflict, unauthorized } from "../utils/http.js";
import { Validator } from "../utils/validate.js";
import { logger } from "../utils/logger.js";

// Выдаёт пользователю cookie с JWT (httpOnly) и CSRF-токеном (читаемый JS).
function issueSession(res, user) {
  const maxAge = sessionMaxAgeMs();
  const token = signToken(user);
  const csrf = generateCsrfToken();
  res.cookie(TOKEN_COOKIE, token, authCookieOptions(maxAge));
  res.cookie(CSRF_COOKIE, csrf, csrfCookieOptions(maxAge));
  return csrf;
}

function publicUser(u) {
  return { id: u.id, username: u.username, email: u.email, role: u.role };
}

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const data = new Validator(req.body)
    .string("username", { required: true, min: 3, max: 50 })
    .email("email", { required: true })
    .string("password", { required: true, min: 6, max: 100, trim: false })
    .result();

  if (await findByUsername(data.username)) {
    throw conflict("Пользователь с таким логином уже существует");
  }
  if (await findByEmail(data.email)) {
    throw conflict("Пользователь с таким email уже существует");
  }

  const passwordHash = await hashPassword(data.password);
  const user = await createUser({
    username: data.username,
    email: data.email,
    passwordHash,
    role: "user", // регистрация всегда создаёт обычного пользователя
  });

  const csrfToken = issueSession(res, user);
  logger.info(`Регистрация нового пользователя: ${user.username} (id=${user.id})`);
  res.status(201).json({ user: publicUser(user), csrfToken });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const data = new Validator(req.body)
    .string("username", { required: true })
    .string("password", { required: true, trim: false })
    .result();

  const user = await findByUsername(data.username);
  // Одинаковое сообщение и при неверном логине, и при неверном пароле —
  // чтобы не раскрывать, существует ли пользователь.
  if (!user || !(await verifyPassword(data.password, user.passwordHash))) {
    throw unauthorized("Неверный логин или пароль");
  }

  const csrfToken = issueSession(res, user);
  logger.info(`Успешный вход: ${user.username} (id=${user.id})`);
  res.json({ user: publicUser(user), csrfToken });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(TOKEN_COOKIE, authCookieOptions(0));
  res.clearCookie(CSRF_COOKIE, csrfCookieOptions(0));
  res.status(204).end();
});

// GET /api/auth/me — текущий пользователь (по токену из cookie).
export const me = asyncHandler(async (req, res) => {
  const user = await findById(req.user.id);
  if (!user) throw unauthorized("Пользователь не найден");
  res.json({ user: publicUser(user) });
});

// GET /api/auth/csrf — гарантирует наличие CSRF-cookie и возвращает токен.
export const csrf = asyncHandler(async (req, res) => {
  let token = req.cookies?.[CSRF_COOKIE];
  if (!token) {
    token = generateCsrfToken();
    res.cookie(CSRF_COOKIE, token, csrfCookieOptions(sessionMaxAgeMs()));
  }
  res.json({ csrfToken: token });
});
