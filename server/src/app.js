import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { mountSwagger } from "./docs/swagger.js";
import authRoutes from "./routes/auth.routes.js";
import incidentRoutes from "./routes/incidents.routes.js";
import referenceRoutes from "./routes/reference.routes.js";

export function createApp() {
  const app = express();

  // Если за reverse-proxy (nginx) — корректно определять протокол/secure cookie.
  app.set("trust proxy", 1);

  // CORS включается только если задан CORS_ORIGIN (иначе используем Vite-прокси).
  if (env.corsOrigin) {
    app.use(
      cors({
        origin: env.corsOrigin,
        credentials: true, // разрешаем передачу cookie
        allowedHeaders: ["Content-Type", "X-CSRF-Token"],
      }),
    );
    logger.info(`CORS включён для origin: ${env.corsOrigin}`);
  }

  app.use(express.json());
  app.use(cookieParser());

  // HTTP-логирование запросов через наш логгер.
  app.use(
    morgan("tiny", {
      stream: { write: (msg) => logger.info(msg.trim()) },
    }),
  );

  // Health-check (без авторизации).
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  // Документация API.
  mountSwagger(app);

  // Основные ресурсы.
  app.use("/api/auth", authRoutes);
  app.use("/api/incidents", incidentRoutes);
  app.use("/api/reference", referenceRoutes);

  // 404 и центральный обработчик ошибок — в самом конце.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
