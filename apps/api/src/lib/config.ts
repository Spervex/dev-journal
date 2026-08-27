import "dotenv/config";

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  githubClientId: required("GITHUB_CLIENT_ID"),
  githubClientSecret: required("GITHUB_CLIENT_SECRET"),
  githubCallbackUrl: required("GITHUB_CALLBACK_URL"),
  sessionSecret: required("SESSION_SECRET"),
  tokenEncryptionKey: required("TOKEN_ENCRYPTION_KEY"),
  aiBaseUrl: process.env.AI_BASE_URL ?? "http://localhost:11434/v1",
  aiApiKey: process.env.AI_API_KEY ?? "ollama",
  aiModel: process.env.AI_MODEL ?? "llama3.2",
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
};