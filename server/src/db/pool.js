import pg from "pg";
import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";

const { Pool } = pg;

// Пул соединений к PostgreSQL.
// Локально host = путь к unix-socket (/var/run/postgresql) => peer-аутентификация.
export const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  database: env.db.database,
  password: env.db.password,
  max: 10,
  idleTimeoutMillis: 30000,
});

pool.on("error", (err) => {
  logger.error("Неожиданная ошибка пула PostgreSQL:", err.message);
});

// Тонкая обёртка для запросов (удобно для логирования/отладки).
export function query(text, params) {
  return pool.query(text, params);
}

// Проверка доступности БД при старте.
export async function assertDbConnection() {
  const { rows } = await pool.query("SELECT current_database() AS db, current_user AS usr");
  logger.info(`Подключение к БД установлено: ${rows[0].db} (пользователь ${rows[0].usr})`);
}
