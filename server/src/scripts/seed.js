// Создаёт демо-пользователей: администратора и обычного пользователя.
// Идемпотентно: если пользователь уже есть — пропускает.
import { pool, query } from "../db/pool.js";
import { hashPassword } from "../utils/auth.js";
import { logger } from "../utils/logger.js";

const USERS = [
  { username: "admin", email: "admin@example.com", password: "admin123", role: "admin" },
  { username: "user", email: "user@example.com", password: "user123", role: "user" },
];

async function seed() {
  for (const u of USERS) {
    const { rows } = await query("SELECT id FROM users WHERE username = $1", [u.username]);
    if (rows.length) {
      logger.info(`Пользователь '${u.username}' уже существует — пропуск.`);
      continue;
    }
    const passwordHash = await hashPassword(u.password);
    await query(
      `INSERT INTO users (username, email, password_hash, role) VALUES ($1,$2,$3,$4)`,
      [u.username, u.email, passwordHash, u.role],
    );
    logger.info(`Создан пользователь '${u.username}' (роль: ${u.role}, пароль: ${u.password}).`);
  }
}

seed()
  .then(() => pool.end())
  .then(() => {
    logger.info("Сидинг завершён.");
    process.exit(0);
  })
  .catch(async (err) => {
    logger.error("Ошибка сидинга:", err.message);
    await pool.end();
    process.exit(1);
  });
