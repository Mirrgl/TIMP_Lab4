import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// --- Пароли (bcrypt) ---
const SALT_ROUNDS = 12;

export function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

// --- JWT ---
export function signToken(user) {
  // В токен кладём минимум: идентификатор, имя и роль.
  return jwt.sign(
    { sub: user.id, username: user.username, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn },
  );
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwt.secret);
}

// --- CSRF (double-submit token) ---
export function generateCsrfToken() {
  return crypto.randomBytes(24).toString("hex");
}

// --- Cookie ---
export const TOKEN_COOKIE = "token";
export const CSRF_COOKIE = "csrfToken";

// Опции для httpOnly-cookie с JWT (недоступна из JS => защита от кражи через XSS).
export function authCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: "/",
    maxAge: maxAgeMs,
  };
}

// Опции для CSRF-cookie: НЕ httpOnly, чтобы фронт мог прочитать и отправить в заголовке.
export function csrfCookieOptions(maxAgeMs) {
  return {
    httpOnly: false,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: "/",
    maxAge: maxAgeMs,
  };
}

// Срок жизни сессии в мс (для maxAge cookie) — синхронизирован с JWT_EXPIRES_IN.
export function sessionMaxAgeMs() {
  const v = env.jwt.expiresIn;
  const match = /^(\d+)([smhd])$/.exec(String(v));
  if (!match) return 2 * 60 * 60 * 1000;
  const n = Number(match[1]);
  const unit = match[2];
  const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit];
  return n * mult;
}
