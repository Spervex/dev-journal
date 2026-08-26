import { NextFunction, Request, Response } from "express";
import { logger } from "../lib/logger";

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  logger.error(err);
  const message = err instanceof Error ? err.message : "Unexpected error";
  res.status(500).json({ error: message });
}