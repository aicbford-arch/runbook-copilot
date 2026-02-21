import dotenv from "dotenv";

dotenv.config();

export const Config = {
  githubToken: process.env.GITHUB_TOKEN,
  openAIApiKey: process.env.OPENAI_API_KEY,
  qdrantUrl: process.env.QDRANT_URL || "http://localhost:6333",
  qdrantApiKey: process.env.QDRANT_API_KEY,
};

export function requireEnv(variable: keyof typeof Config): string {
  const value = Config[variable];
  if (!value) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
  return value;
}
