import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

vi.mock("@prisma/client", () => {
  const mockPrisma = {
    user: { findUnique: vi.fn(), upsert: vi.fn() },
    repo: { findMany: vi.fn().mockResolvedValue([]), findUniqueOrThrow: vi.fn(), create: vi.fn(), updateMany: vi.fn(), deleteMany: vi.fn(), count: vi.fn().mockResolvedValue(0) },
    commit: { findMany: vi.fn().mockResolvedValue([]), findUniqueOrThrow: vi.fn(), upsert: vi.fn(), count: vi.fn().mockResolvedValue(0) },
    journalEntry: { upsert: vi.fn() },
    summary: { findMany: vi.fn().mockResolvedValue([]), create: vi.fn() },
    $disconnect: vi.fn(),
  };
  return { PrismaClient: vi.fn(() => mockPrisma) };
});

describe("GET /health", () => {
  it("returns ok", async () => {
    const res = await request(createApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe("Auth routes", () => {
  it("GET /auth/me returns 401 when not authenticated", async () => {
    const res = await request(createApp()).get("/auth/me");
    expect(res.status).toBe(401);
  });

  it("POST /logout returns 204", async () => {
    const res = await request(createApp()).post("/auth/logout");
    expect(res.status).toBe(204);
  });
});

describe("Repos routes", () => {
  it("GET /repos returns 401 when not authenticated", async () => {
    const res = await request(createApp()).get("/repos");
    expect(res.status).toBe(401);
  });
});

describe("Commits routes", () => {
  it("GET /commits returns 401 when not authenticated", async () => {
    const res = await request(createApp()).get("/commits");
    expect(res.status).toBe(401);
  });
});

describe("Summary routes", () => {
  it("GET /summary returns 401 when not authenticated", async () => {
    const res = await request(createApp()).get("/summary");
    expect(res.status).toBe(401);
  });

  it("POST /summary returns 401 when not authenticated", async () => {
    const res = await request(createApp()).post("/summary");
    expect(res.status).toBe(401);
  });
});
