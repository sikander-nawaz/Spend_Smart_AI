import "server-only";

import { PROPOSE_TOOL, type ToolCall } from "./calculations/proposals";

export class AiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

type Provider = "gemini" | "openrouter";
export type AiConfig = { provider: Provider; apiKey: string; model: string };

const ENDPOINTS: Record<Provider, string> = {
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
};

/** A Google AI Studio key is used if present, otherwise OpenRouter. */
export function aiConfig(): AiConfig | null {
  const { GEMINI_API_KEY, GEMINI_MODEL, OPENROUTER_API_KEY, OPENROUTER_MODEL } = process.env;
  if (GEMINI_API_KEY) {
    return { provider: "gemini", apiKey: GEMINI_API_KEY.trim(), model: GEMINI_MODEL?.trim() || "gemini-3.8-flash" };
  }
  return OPENROUTER_API_KEY && OPENROUTER_MODEL
    ? { provider: "openrouter", apiKey: OPENROUTER_API_KEY, model: OPENROUTER_MODEL }
    : null;
}

export async function askModel(
  config: AiConfig,
  system: string,
  user: string,
): Promise<{ text: string; toolCalls: ToolCall[] }> {
  let response: Response;
  try {
    response = await fetch(ENDPOINTS[config.provider], {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        ...(config.provider === "openrouter" && { "X-Title": "SpendSmart" }),
      },
      body: JSON.stringify({
        model: config.model,
        // Leaves room for models that spend tokens on reasoning before answering.
        max_tokens: 4000,
        // Gemini 3 asks callers not to set sampling options such as temperature.
        ...(config.provider === "gemini" ? { reasoning_effort: "low" } : { temperature: 0.3 }),
        tools: [PROPOSE_TOOL],
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
  } catch {
    throw new AiError("Could not reach the AI service. Please try again.", 502);
  }

  if (!response.ok) {
    // Only the status is logged: provider error bodies can echo the prompt.
    console.error(`AI request to ${config.provider} failed with status`, response.status);
    // Google reports a bad key as 400, so the body is checked (and never logged).
    const badKey = response.status === 400 && /api[ _]key/i.test(await response.text().catch(() => ""));
    if (response.status === 429) {
      throw new AiError("The AI limit was reached. Wait a minute, or check your quota.", 429);
    }
    if (badKey || [401, 402, 403].includes(response.status)) {
      throw new AiError("The AI service rejected the request. Check the API key and your account.", 502);
    }
    if ([400, 404].includes(response.status)) {
      throw new AiError("The AI model is unavailable. Check the model name in your settings.", 502);
    }
    throw new AiError("The AI service had a problem. Please try again.", 502);
  }

  const body = await response.json().catch(() => null);
  const message = body?.choices?.[0]?.message;
  const text = typeof message?.content === "string" ? message.content.trim() : "";
  const toolCalls: ToolCall[] = Array.isArray(message?.tool_calls) ? message.tool_calls : [];
  if (!text && !toolCalls.length) {
    throw new AiError("The AI returned an empty answer. Please try again.", 502);
  }
  return { text, toolCalls };
}
