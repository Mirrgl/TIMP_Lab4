import { TOKEN_COOKIE, verifyToken } from "../utils/auth.js";
import { forbidden, unauthorized } from "../utils/http.js";

// Проверяет JWT из httpOnly-cookie и кладёт пользователя в req.user.
export function authenticate(req, _res, next) {
  const token = req.cookies?.[TOKEN_COOKIE];
  if (!token) {
    return next(unauthorized("Требуется авторизация: токен отсутствует"));
  }
  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.sub,
      username: payload.username,
      role: payload.role,
    };
    return next();
  } catch {
    return next(unauthorized("Недействительный или просроченный токен"));
  }
}

// Требует роль admin (иначе 403 Forbidden).
export function requireAdmin(req, _res, next) {
  if (req.user?.role !== "admin") {
    return next(forbidden("Недостаточно прав: действие доступно только администратору"));
  }
  return next();
}
