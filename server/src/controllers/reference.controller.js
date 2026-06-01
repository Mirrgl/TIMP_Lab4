import {
  listEvents,
  listFilterOptions,
  listSources,
} from "../models/reference.model.js";
import { asyncHandler } from "../utils/http.js";

// GET /api/reference/events
export const getEvents = asyncHandler(async (_req, res) => {
  res.json({ data: await listEvents() });
});

// GET /api/reference/sources
export const getSources = asyncHandler(async (_req, res) => {
  res.json({ data: await listSources() });
});

// GET /api/reference/filters — допустимые значения для фильтров.
export const getFilters = asyncHandler(async (_req, res) => {
  res.json({ data: await listFilterOptions() });
});
