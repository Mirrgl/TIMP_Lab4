import dotenv from "dotenv";

dotenv.config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Не задана обязательная переменная окружения: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT ?? 5000),

  db: {
    host: process.env.PGHOST ?? "/var/run/postgresql",
    port: Number(process.env.PGPORT ?? 5432),
    user: process.env.PGUSER ?? "obmetko",
    database: process.env.PGDATABASE ?? "security_db",
    // Пустой пароль => peer/trust-аутентификация (локальный socket).
    password: process.env.PGPASSWORD ? process.env.PGPASSWORD : undefined,
  },

  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN ?? "2h",
  },

  cookie: {
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SAMESITE ?? "lax",
  },

  corsOrigin: process.env.CORS_ORIGIN || null,
};
