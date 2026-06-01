import { query } from "../db/pool.js";

// Справочник «Мероприятия» — для выпадающих списков на фронте.
export async function listEvents() {
  const { rows } = await query(
    `SELECT
       "ID_мероприятия" AS id,
       "Название"       AS name,
       "Место_проведения" AS location,
       "Уровень_риска"  AS "riskLevel"
     FROM "Мероприятия"
     ORDER BY "Название"`,
  );
  return rows;
}

// Справочник «Источники инцидентов».
export async function listSources() {
  const { rows } = await query(
    `SELECT
       "ID_источника"      AS id,
       "Название_источника" AS name,
       "Тип_источника"     AS type,
       "Зона"              AS zone
     FROM "Источники_инцидентов"
     ORDER BY "Название_источника"`,
  );
  return rows;
}

// Различные значения для фильтров (статусы и степени угрозы) — берём из данных.
export async function listFilterOptions() {
  const states = await query(
    `SELECT DISTINCT "Состояние" AS value FROM "Инциденты"
     WHERE "Состояние" IS NOT NULL ORDER BY 1`,
  );
  const threats = await query(
    `SELECT DISTINCT "Степень_угрозы" AS value FROM "Инциденты"
     WHERE "Степень_угрозы" IS NOT NULL ORDER BY 1`,
  );
  return {
    states: states.rows.map((r) => r.value),
    threatLevels: threats.rows.map((r) => r.value),
  };
}
