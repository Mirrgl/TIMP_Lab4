import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { assertDbConnection, pool } from "./db/pool.js";
import { logger } from "./utils/logger.js";

async function start() {
  try {
    await assertDbConnection();
  } catch (err) {
    logger.error("Не удалось подключиться к БД:", err.message);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info(`Сервер запущен: http://localhost:${env.port} (${env.nodeEnv})`);
    logger.info(`Документация API: http://localhost:${env.port}/api/docs`);
  });

  // Корректное завершение.
  const shutdown = async (signal) => {
    logger.info(`Получен сигнал ${signal}, останавливаю сервер...`);
    server.close(async () => {
      await pool.end();
      logger.info("Сервер остановлен.");
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start();
