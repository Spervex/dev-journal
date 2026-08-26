import { describe, it, expect } from "vitest";
import { commitSchema, journalEntrySchema, summarySchema, generateSummaryRequestSchema } from "../src/index";

describe("commit schema", () => {
  it("validates a valid commit", () => {
    const result = commitSchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      repoId: "550e8400-e29b-41d4-a716-446655440001",
      sha: "abc123",
      message: "feat: add new feature",
      authoredAt: "2024-01-01T00:00:00Z",
      url: "https://github.com/test/repo/commit/abc123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid commit", () => {
    const result = commitSchema.safeParse({ id: "not-a-uuid" });
    expect(result.success).toBe(false);
  });
});

describe("journalEntry schema", () => {
  it("validates a valid entry", () => {
    const result = journalEntrySchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      commitId: "550e8400-e29b-41d4-a716-446655440001",
      note: "Worked on auth",
      createdAt: "2024-01-01T00:00:00Z",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty note", () => {
    const result = journalEntrySchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      commitId: "550e8400-e29b-41d4-a716-446655440001",
      note: "",
      createdAt: "2024-01-01T00:00:00Z",
    });
    expect(result.success).toBe(false);
  });
});

describe("summary schema", () => {
  it("validates a valid summary", () => {
    const result = summarySchema.safeParse({
      id: "550e8400-e29b-41d4-a716-446655440000",
      userId: "550e8400-e29b-41d4-a716-446655440001",
      weekStart: "2024-01-01",
      weekEnd: "2024-01-08",
      content: "# Weekly Summary",
      generatedAt: "2024-01-08T00:00:00Z",
    });
    expect(result.success).toBe(true);
  });
});

describe("generateSummaryRequest schema", () => {
  it("validates a valid request", () => {
    const result = generateSummaryRequestSchema.safeParse({
      weekStart: "2024-01-01",
    });
    expect(result.success).toBe(true);
  });
});
