import { CSRF_COOKIE } from "../utils/auth.js";
import { forbidden } from "../utils/http.js";

// Защита от CSRF по схеме double-submit cookie:
// клиент дублирует значение csrf-cookie в заголовке X-CSRF-Token.
// Сайт-злоумышленник не может прочитать cookie жертвы => не сможет подделать заголовок.
// Проверяем только небезопасные методы (мутации).
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }
  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get("X-CSRF-Token");

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(forbidden("Ошибка CSRF-проверки: отсутствует или неверный CSRF-токен"));
  }
  return next();
}
