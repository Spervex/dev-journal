import OpenAI from "openai";
import { config } from "./config";

export const ai = new OpenAI({
  baseURL: config.aiBaseUrl,
  apiKey: config.aiApiKey,
});

export const AI_MODEL = config.aiModel;
