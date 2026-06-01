import { query } from "../db/pool.js";

// Набор колонок инцидента с маппингом русских имён на чистые JSON-ключи.
const SELECT_COLUMNS = `
  i."ID_инцидента"        AS id,
  i."ID_мероприятия"      AS "eventId",
  m."Название"            AS "eventName",
  i."ID_источника"        AS "sourceId",
  s."Название_источника"  AS "sourceName",
  s."Тип_источника"       AS "sourceType",
  i."Дата_и_время"        AS datetime,
  i."Тип_инцидента"       AS type,
  i."Степень_угрозы"      AS "threatLevel",
  i."Состояние"           AS state,
  i."Описание"            AS description
`;

const FROM_JOINS = `
  FROM "Инциденты" i
  JOIN "Мероприятия" m          ON m."ID_мероприятия" = i."ID_мероприятия"
  JOIN "Источники_инцидентов" s ON s."ID_источника"   = i."ID_источника"
`;

// Разрешённые поля сортировки (защита от SQL-инъекций в ORDER BY).
const SORTABLE = {
  id: `i."ID_инцидента"`,
  datetime: `i."Дата_и_время"`,
  threatLevel: `i."Степень_угрозы"`,
  state: `i."Состояние"`,
  type: `i."Тип_инцидента"`,
};

function buildFilters({ search, state, threatLevel, eventId, sourceId }) {
  const clauses = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    const p = `$${params.length}`;
    clauses.push(`(i."Описание" ILIKE ${p} OR i."Тип_инцидента" ILIKE ${p})`);
  }
  if (state) {
    params.push(state);
    clauses.push(`i."Состояние" = $${params.length}`);
  }
  if (threatLevel) {
    params.push(threatLevel);
    clauses.push(`i."Степень_угрозы" = $${params.length}`);
  }
  if (eventId) {
    params.push(eventId);
    clauses.push(`i."ID_мероприятия" = $${params.length}`);
  }
  if (sourceId) {
    params.push(sourceId);
    clauses.push(`i."ID_источника" = $${params.length}`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return { where, params };
}

export async function listIncidents(opts) {
  const { page, limit, sort, order } = opts;
  const { where, params } = buildFilters(opts);

  const sortColumn = SORTABLE[sort] ?? SORTABLE.datetime;
  const sortOrder = order === "asc" ? "ASC" : "DESC";
  const offset = (page - 1) * limit;

  // Всего записей (с учётом фильтров) — для пагинации.
  const countSql = `SELECT COUNT(*)::int AS total ${FROM_JOINS} ${where}`;
  const { rows: countRows } = await query(countSql, params);
  const total = countRows[0].total;

  // Страница данных.
  const dataSql = `
    SELECT ${SELECT_COLUMNS}
    ${FROM_JOINS}
    ${where}
    ORDER BY ${sortColumn} ${sortOrder}, i."ID_инцидента" DESC
    LIMIT $${params.length + 1} OFFSET $${params.length + 2}
  `;
  const { rows } = await query(dataSql, [...params, limit, offset]);

  return { rows, total };
}

export async function getIncidentById(id) {
  const { rows } = await query(
    `SELECT ${SELECT_COLUMNS} ${FROM_JOINS} WHERE i."ID_инцидента" = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createIncident(data) {
  const { rows } = await query(
    `INSERT INTO "Инциденты"
       ("ID_мероприятия","ID_источника","Дата_и_время","Тип_инцидента","Степень_угрозы","Состояние","Описание")
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING "ID_инцидента" AS id`,
    [
      data.eventId,
      data.sourceId,
      data.datetime,
      data.type ?? null,
      data.threatLevel ?? null,
      data.state ?? null,
      data.description ?? null,
    ],
  );
  return getIncidentById(rows[0].id);
}

export async function updateIncident(id, data) {
  const { rows } = await query(
    `UPDATE "Инциденты" SET
       "ID_мероприятия" = $1,
       "ID_источника"   = $2,
       "Дата_и_время"   = $3,
       "Тип_инцидента"  = $4,
       "Степень_угрозы" = $5,
       "Состояние"      = $6,
       "Описание"       = $7
     WHERE "ID_инцидента" = $8
     RETURNING "ID_инцидента" AS id`,
    [
      data.eventId,
      data.sourceId,
      data.datetime,
      data.type ?? null,
      data.threatLevel ?? null,
      data.state ?? null,
      data.description ?? null,
      id,
    ],
  );
  if (!rows[0]) return null;
  return getIncidentById(id);
}

export async function deleteIncident(id) {
  const { rows } = await query(
    `DELETE FROM "Инциденты" WHERE "ID_инцидента" = $1 RETURNING "ID_инцидента" AS id`,
    [id],
  );
  return rows[0] ?? null;
}

export async function eventExists(id) {
  const { rows } = await query(
    `SELECT 1 FROM "Мероприятия" WHERE "ID_мероприятия" = $1`,
    [id],
  );
  return rows.length > 0;
}

export async function sourceExists(id) {
  const { rows } = await query(
    `SELECT 1 FROM "Источники_инцидентов" WHERE "ID_источника" = $1`,
    [id],
  );
  return rows.length > 0;
}
