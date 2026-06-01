import {
  createIncident,
  deleteIncident,
  eventExists,
  getIncidentById,
  listIncidents,
  sourceExists,
  updateIncident,
} from "../models/incident.model.js";
import { asyncHandler, badRequest, notFound } from "../utils/http.js";
import { Validator } from "../utils/validate.js";
import { logger } from "../utils/logger.js";

const MAX_LIMIT = 100;

// Разбор и нормализация query-параметров пагинации/фильтрации/сортировки.
function parseQuery(q) {
  let page = Number.parseInt(q.page, 10);
  let limit = Number.parseInt(q.limit, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;
  if (!Number.isInteger(limit) || limit < 1) limit = 10;
  if (limit > MAX_LIMIT) limit = MAX_LIMIT;

  return {
    page,
    limit,
    search: q.search?.trim() || undefined,
    state: q.state?.trim() || undefined,
    threatLevel: q.threatLevel?.trim() || undefined,
    eventId: q.eventId ? Number(q.eventId) : undefined,
    sourceId: q.sourceId ? Number(q.sourceId) : undefined,
    sort: q.sort || "datetime",
    order: q.order === "asc" ? "asc" : "desc",
  };
}

// Валидация тела для создания/обновления инцидента + проверка существования FK.
async function validateIncidentBody(body) {
  const data = new Validator(body)
    .integer("eventId", { required: true, positive: true })
    .integer("sourceId", { required: true, positive: true })
    .datetime("datetime", { required: true })
    .string("type", { max: 100 })
    .string("threatLevel", { max: 30 })
    .string("state", { max: 50 })
    .string("description", { max: 5000 })
    .result();

  // Целостность ссылок: мероприятие и источник должны существовать.
  const fieldErrors = {};
  if (!(await eventExists(data.eventId))) {
    fieldErrors.eventId = "Указанное мероприятие не найдено";
  }
  if (!(await sourceExists(data.sourceId))) {
    fieldErrors.sourceId = "Указанный источник не найден";
  }
  if (Object.keys(fieldErrors).length) {
    throw badRequest("Ошибка валидации данных", fieldErrors);
  }
  return data;
}

// GET /api/incidents
export const list = asyncHandler(async (req, res) => {
  const opts = parseQuery(req.query);
  const { rows, total } = await listIncidents(opts);
  res.json({
    data: rows,
    pagination: {
      page: opts.page,
      limit: opts.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / opts.limit)),
    },
  });
});

// GET /api/incidents/:id
export const getOne = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const incident = await getIncidentById(id);
  if (!incident) throw notFound("Инцидент не найден");
  res.json({ data: incident });
});

// POST /api/incidents  (только admin)
export const create = asyncHandler(async (req, res) => {
  const data = await validateIncidentBody(req.body);
  const incident = await createIncident(data);
  logger.info(`Создан инцидент id=${incident.id} (пользователь ${req.user.username})`);
  res.status(201).json({ data: incident });
});

// PUT /api/incidents/:id  (только admin)
export const update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  if (!(await getIncidentById(id))) throw notFound("Инцидент не найден");

  const data = await validateIncidentBody(req.body);
  const incident = await updateIncident(id, data);
  logger.info(`Обновлён инцидент id=${id} (пользователь ${req.user.username})`);
  res.json({ data: incident });
});

// DELETE /api/incidents/:id  (только admin)
export const remove = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw badRequest("Некорректный идентификатор");
  const deleted = await deleteIncident(id);
  if (!deleted) throw notFound("Инцидент не найден");
  logger.info(`Удалён инцидент id=${id} (пользователь ${req.user.username})`);
  res.status(204).end();
});
