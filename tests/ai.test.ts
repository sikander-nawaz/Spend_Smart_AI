import { afterEach, describe, expect, it, vi } from "vitest";
import { aiConfig, askModel } from "../src/lib/ai";

vi.mock("server-only", () => ({}));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const config = { apiKey: "k", model: "openrouter/free" };

describe("OpenRouter", () => {
  it("needs both a key and a model, and ignores a Google key", () => {
    vi.stubEnv("GEMINI_API_KEY", "g");
    vi.stubEnv("OPENROUTER_API_KEY", "");
    vi.stubEnv("OPENROUTER_MODEL", "openrouter/free");
    expect(aiConfig()).toBeNull();
    vi.stubEnv("OPENROUTER_API_KEY", "k");
    expect(aiConfig()).toEqual(config);
  });
  it("calls OpenRouter only", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: "Hi" } }] }));
    vi.stubGlobal("fetch", fetch);
    await expect(askModel(config, "s", "u")).resolves.toEqual({ text: "Hi", toolCalls: [] });
    expect(fetch.mock.calls[0][0]).toBe("https://openrouter.ai/api/v1/chat/completions");
  });
  it("explains a rejected key", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 401 })));
    await expect(askModel(config, "s", "u")).rejects.toThrow("Check the API key");
  });
});
