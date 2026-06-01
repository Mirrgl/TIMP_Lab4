import { query } from "../db/pool.js";

const PUBLIC_FIELDS = `id, username, email, role, created_at AS "createdAt"`;

export async function findByUsername(username) {
  const { rows } = await query(
    `SELECT id, username, email, role, password_hash AS "passwordHash"
     FROM users WHERE username = $1`,
    [username],
  );
  return rows[0] ?? null;
}

export async function findByEmail(email) {
  const { rows } = await query(`SELECT id FROM users WHERE email = $1`, [email]);
  return rows[0] ?? null;
}

export async function findById(id) {
  const { rows } = await query(
    `SELECT ${PUBLIC_FIELDS} FROM users WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createUser({ username, email, passwordHash, role = "user" }) {
  const { rows } = await query(
    `INSERT INTO users (username, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_FIELDS}`,
    [username, email, passwordHash, role],
  );
  return rows[0];
}
