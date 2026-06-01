import { AppError } from "../utils/http.js";
import { logger } from "../utils/logger.js";

// Обработчик несуществующих маршрутов => 404.
export function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Маршрут не найден: ${req.method} ${req.originalUrl}`));
}

// Центральный обработчик ошибок: единый формат ответа + логирование на сервере.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  const status = err instanceof AppError ? err.status : 500;

  if (status >= 500) {
    // Серверные ошибки логируем полностью (со стеком).
    logger.error(`${req.method} ${req.originalUrl} ->`, err.stack || err.message);
  } else {
    // Клиентские ошибки — кратко.
    logger.warn(`${req.method} ${req.originalUrl} -> ${status}: ${err.message}`);
  }

  res.status(status).json({
    error: {
      status,
      message:
        status >= 500
          ? "Внутренняя ошибка сервера"
          : err.message || "Ошибка запроса",
      ...(err.details ? { details: err.details } : {}),
    },
  });
}
