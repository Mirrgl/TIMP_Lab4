import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const spec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "API системы учёта инцидентов безопасности",
      version: "1.0.0",
      description:
        "REST API лабораторной работы №4. Аутентификация через JWT в httpOnly-cookie, " +
        "защита от CSRF (double-submit), ролевая авторизация (admin/user).",
    },
    servers: [{ url: "/", description: "Текущий сервер" }],
    components: {
      schemas: {
        IncidentInput: {
          type: "object",
          required: ["eventId", "sourceId", "datetime"],
          properties: {
            eventId: { type: "integer", example: 1, description: "ID мероприятия" },
            sourceId: { type: "integer", example: 2, description: "ID источника" },
            datetime: { type: "string", format: "date-time", example: "2024-05-21T18:40:00.000Z" },
            type: { type: "string", example: "Подозрительный предмет" },
            threatLevel: { type: "string", example: "Высокая" },
            state: { type: "string", example: "В работе" },
            description: { type: "string", example: "Бесхозная сумка возле сцены" },
          },
        },
        Error: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: {
                status: { type: "integer", example: 400 },
                message: { type: "string", example: "Ошибка валидации данных" },
                details: { type: "object" },
              },
            },
          },
        },
      },
    },
  },
  // Аннотации @openapi берём из файлов маршрутов.
  apis: ["./src/routes/*.js"],
});

export function mountSwagger(app) {
  app.get("/api/docs.json", (_req, res) => res.json(spec));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(spec, {
    customSiteTitle: "API инцидентов — Swagger",
  }));
}
