import "server-only";

import { PROPOSE_TOOL, type ToolCall } from "./calculations/proposals";

export class AiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export type AiConfig = { apiKey: string; model: string };

export function aiConfig(): AiConfig | null {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  const model = process.env.OPENROUTER_MODEL?.trim();
  return apiKey && model ? { apiKey, model } : null;
}

export async function askModel(
  config: AiConfig,
  system: string,
  user: string,
): Promise<{ text: string; toolCalls: ToolCall[] }> {
  let response: Response;
  try {
    response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "X-Title": "SpendSmart",
      },
      body: JSON.stringify({
        model: config.model,
        // Leaves room for models that spend tokens on reasoning before answering.
        max_tokens: 4000,
        temperature: 0.3,
        tools: [PROPOSE_TOOL],
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      // Free models can be slow to start.
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });
  } catch {
    throw new AiError("Could not reach the AI service. Please try again.", 502);
  }

  if (!response.ok) {
    // Only the status is logged: provider error bodies can echo the prompt.
    console.error("OpenRouter request failed with status", response.status);
    if (response.status === 429) {
      throw new AiError("The AI limit was reached. Wait a minute and try again.", 429);
    }
    if ([401, 402, 403].includes(response.status)) {
      throw new AiError("The AI service rejected the request. Check the API key and account credit.", 502);
    }
    if ([400, 404].includes(response.status)) {
      throw new AiError("The AI model is unavailable. Check OPENROUTER_MODEL.", 502);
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
