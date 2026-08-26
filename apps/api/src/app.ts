import express from "express";
import cors from "cors";
import session from "express-session";
import pinoHttp from "pino-http";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { passport } from "./lib/passport";
import { config } from "./lib/config";
import { logger } from "./lib/logger";
import { errorMiddleware } from "./middleware/error.middleware";
import { authRouter } from "./routes/auth.routes";
import { reposRouter } from "./routes/repos.routes";
import { commitsRouter } from "./routes/commits.routes";
import { summaryRouter } from "./routes/summary.routes";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(pinoHttp({ logger }));
  app.use(
    session({
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
    }),
  );
  app.use(passport.initialize());
  app.use(passport.session());

  const swaggerSpec = swaggerJsdoc({
    definition: {
      openapi: "3.0.0",
      info: { title: "Dev Journal API", version: "1.0.0" },
    },
    apis: ["./src/routes/*.ts"],
  });
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use("/auth", authRouter);
  app.use("/repos", reposRouter);
  app.use("/commits", commitsRouter);
  app.use("/summary", summaryRouter);

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use(errorMiddleware);

  return app;
}
