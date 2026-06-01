// Класс ошибки приложения: несёт HTTP-статус и человекочитаемое сообщение.
export class AppError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.details = details;
  }
}

// Удобные фабрики типовых ошибок.
export const badRequest = (msg = "Некорректный запрос", details) =>
  new AppError(400, msg, details);
export const unauthorized = (msg = "Требуется авторизация") =>
  new AppError(401, msg);
export const forbidden = (msg = "Доступ запрещён") => new AppError(403, msg);
export const notFound = (msg = "Ресурс не найден") => new AppError(404, msg);
export const conflict = (msg = "Конфликт данных") => new AppError(409, msg);

// Обёртка для async-обработчиков: пробрасывает ошибки в next().
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
