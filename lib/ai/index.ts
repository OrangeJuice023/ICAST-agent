import { createAnthropicProvider } from "./anthropic";
import { createOpenAICompatibleProvider } from "./openaiCompat";
import type { AIProvider } from "./types";

export type AiProviderName = "anthropic" | "openai-compatible";

export function aiProviderName(): AiProviderName {
  const raw = (process.env.AI_PROVIDER ?? "").toLowerCase();
  if (raw === "openai" || raw === "openai-compatible") return "openai-compatible";
  return "anthropic";
}

export function aiApiKey(): string | undefined {
  if (process.env.AI_API_KEY) return process.env.AI_API_KEY;
  if (aiProviderName() === "anthropic" && process.env.ANTHROPIC_API_KEY)
    return process.env.ANTHROPIC_API_KEY;
  if (
    aiProviderName() === "openai-compatible" &&
    process.env.OPENAI_API_KEY
  )
    return process.env.OPENAI_API_KEY;
  return undefined;
}

export function aiModel(): string {
  if (process.env.AI_MODEL) return process.env.AI_MODEL;
  return aiProviderName() === "anthropic" ? "claude-opus-4-8" : "gpt-4o-mini";
}

export function aiBaseUrl(): string {
  return process.env.AI_BASE_URL ?? "https://api.openai.com/v1";
}

export function isAiConfigured(): boolean {
  return Boolean(aiApiKey());
}

export function getAIProvider(): AIProvider {
  const key = aiApiKey();
  if (!key) throw new Error("No AI API key configured");
  if (aiProviderName() === "openai-compatible") {
    return createOpenAICompatibleProvider({
      apiKey: key,
      model: aiModel(),
      baseUrl: aiBaseUrl(),
    });
  }
  return createAnthropicProvider({ apiKey: key, model: aiModel() });
}
