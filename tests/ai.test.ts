import { afterEach, describe, expect, it, vi } from "vitest";
import { aiConfig, askModel } from "../src/lib/ai";

vi.mock("server-only", () => ({}));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const gemini = { provider: "gemini", apiKey: "k", model: "gemini-3.8-flash" } as const;

describe("AI provider", () => {
  it("prefers a Google key and falls back to OpenRouter", () => {
    vi.stubEnv("OPENROUTER_API_KEY", "o");
    vi.stubEnv("OPENROUTER_MODEL", "m");
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(aiConfig()?.provider).toBe("openrouter");
    vi.stubEnv("GEMINI_API_KEY", "g");
    vi.stubEnv("GEMINI_MODEL", "");
    expect(aiConfig()).toEqual({ provider: "gemini", apiKey: "g", model: "gemini-3.8-flash" });
  });
  it("calls Google without sampling options", async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: "Hi" } }] }));
    vi.stubGlobal("fetch", fetch);
    await expect(askModel(gemini, "s", "u")).resolves.toEqual({ text: "Hi", toolCalls: [] });
    expect(fetch.mock.calls[0][0]).toContain("generativelanguage.googleapis.com");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).not.toHaveProperty("temperature");
  });
  it("reports a bad Google key as a key problem", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("API key not valid", { status: 400 })));
    await expect(askModel(gemini, "s", "u")).rejects.toThrow("Check the API key");
  });
});
