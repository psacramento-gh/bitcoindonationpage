import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const checkBotId = vi.fn();

vi.mock("botid/server", () => ({
  checkBotId: (...args: unknown[]) => checkBotId(...args),
}));

vi.mock("@/lib/admin-session", () => ({
  createAdminSession: vi.fn(async () => undefined),
}));

vi.mock("@/lib/rate-limit", () => {
  class RateLimitError extends Error {
    constructor() {
      super("Too many requests. Please wait and try again.");
      this.name = "RateLimitError";
    }
  }
  return {
    enforceRateLimit: vi.fn(async () => undefined),
    RateLimitError,
  };
});

import { createAdminSession } from "@/lib/admin-session";
import { BOT_DENIED_MESSAGE } from "@/lib/bot-protection";
import { enforceRateLimit, RateLimitError } from "@/lib/rate-limit";
import { POST } from "@/app/api/admin/login/route";

const PASSWORD = "preview-admin-password-not-for-logs";
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");

function loginRequest(
  password: unknown,
  extraHeaders: Record<string, string> = {},
  rawBody?: string
) {
  return new Request("https://preview.example/api/admin/login", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "preview.example",
      origin: "https://preview.example",
      ...extraHeaders,
    },
    body: rawBody ?? JSON.stringify({ password }),
  });
}

describe("POST /api/admin/login", () => {
  const consoleMethods = ["log", "info", "debug", "warn", "error"] as const;
  const consoleSpies = consoleMethods.map((method) =>
    vi.spyOn(console, method).mockImplementation(() => undefined)
  );

  beforeEach(() => {
    vi.stubEnv("ADMIN_PASSWORD", PASSWORD);
    vi.stubEnv("VERCEL", "");
    vi.stubEnv("BOTID_DISABLED", "");
    vi.stubEnv("BOTID_BYPASS_SECRET", "");
    checkBotId.mockReset();
    checkBotId.mockResolvedValue({
      isBot: false,
      isHuman: true,
      isVerifiedBot: false,
      bypassed: false,
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
    for (const spy of consoleSpies) spy.mockClear();
  });

  async function readJson(response: Response): Promise<{ text: string; body: unknown }> {
    const text = await response.text();
    return { text, body: JSON.parse(text) as unknown };
  }

  function expectNoSecret(text: string, secret = PASSWORD) {
    expect(text).not.toContain(secret);
    const logs = consoleSpies
      .flatMap((spy) => spy.mock.calls)
      .map((call) => call.map((part) => String(part)).join(" "))
      .join("\n");
    expect(logs).not.toContain(secret);
    expect(text).not.toMatch(/bdp_admin_session|sessionToken|stack/i);
  }

  it("signs in with the correct password without calling BotID off Vercel", async () => {
    const response = await POST(loginRequest(PASSWORD));
    const { text, body } = await readJson(response);
    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true });
    expect(createAdminSession).toHaveBeenCalledOnce();
    expect(checkBotId).not.toHaveBeenCalled();
    expect(enforceRateLimit).toHaveBeenCalledWith("admin", expect.any(Headers));
    expectNoSecret(text);
  });

  it("rejects an incorrect password without opening a session", async () => {
    const response = await POST(loginRequest("wrong-password"));
    const { text, body } = await readJson(response);
    expect(response.status).toBe(401);
    expect(body).toEqual({ error: "Password not recognized." });
    expect(createAdminSession).not.toHaveBeenCalled();
    expectNoSecret(text, "wrong-password");
  });

  it("rejects a non-string password", async () => {
    const response = await POST(loginRequest(1));
    expect(response.status).toBe(401);
    expect(createAdminSession).not.toHaveBeenCalled();
  });

  it("rejects a malformed body", async () => {
    const response = await POST(loginRequest(PASSWORD, {}, "{"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Invalid request." });
    expect(createAdminSession).not.toHaveBeenCalled();
  });

  it("hides the login when the administrator password is unset", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    const response = await POST(loginRequest(PASSWORD));
    expect(response.status).toBe(404);
    expect(createAdminSession).not.toHaveBeenCalled();
    expect(checkBotId).not.toHaveBeenCalled();
  });

  it("rejects a cross-site request before authentication", async () => {
    const response = await POST(
      loginRequest(PASSWORD, { origin: "https://evil.example" })
    );
    expect(response.status).toBe(403);
    expect(createAdminSession).not.toHaveBeenCalled();
  });

  it("rejects a BotID classification on Vercel before the rate limit or session", async () => {
    vi.stubEnv("VERCEL", "1");
    checkBotId.mockResolvedValue({
      isBot: true,
      isHuman: false,
      isVerifiedBot: false,
      bypassed: false,
    });
    const response = await POST(loginRequest(PASSWORD));
    const { text, body } = await readJson(response);
    expect(response.status).toBe(403);
    expect(body).toEqual({ error: BOT_DENIED_MESSAGE });
    expect(checkBotId).toHaveBeenCalledOnce();
    expect(enforceRateLimit).not.toHaveBeenCalled();
    expect(createAdminSession).not.toHaveBeenCalled();
    expectNoSecret(text);
  });

  it("allows a human BotID result on Vercel to continue to the password check", async () => {
    vi.stubEnv("VERCEL", "1");
    const response = await POST(loginRequest(PASSWORD));
    expect(response.status).toBe(200);
    expect(checkBotId.mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(enforceRateLimit).mock.invocationCallOrder[0]
    );
    expect(createAdminSession).toHaveBeenCalledOnce();
  });

  it("still requires the password when BotID is disabled", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("BOTID_DISABLED", "1");
    const rejected = await POST(loginRequest("wrong-password"));
    expect(rejected.status).toBe(401);
    expect(checkBotId).not.toHaveBeenCalled();
    expect(createAdminSession).not.toHaveBeenCalled();

    const accepted = await POST(loginRequest(PASSWORD));
    expect(accepted.status).toBe(200);
    expect(checkBotId).not.toHaveBeenCalled();
  });

  it("does not treat a BotID bypass header as an authentication bypass", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("BOTID_BYPASS_SECRET", "bypass-secret");
    const response = await POST(
      loginRequest("wrong-password", { "x-botid-bypass": "bypass-secret" })
    );
    const { text } = await readJson(response);
    expect(response.status).toBe(401);
    expect(checkBotId).not.toHaveBeenCalled();
    expect(createAdminSession).not.toHaveBeenCalled();
    expectNoSecret(text, "bypass-secret");
  });

  it("rejects the correct password while the rate limit is active", async () => {
    vi.mocked(enforceRateLimit).mockRejectedValueOnce(new RateLimitError());
    const response = await POST(loginRequest(PASSWORD));
    const { text, body } = await readJson(response);
    expect(response.status).toBe(429);
    expect(body).toEqual({
      error: "Too many requests. Please wait and try again.",
    });
    expect(createAdminSession).not.toHaveBeenCalled();
    expectNoSecret(text);
  });

  it("configures the client BotID integration for administrator login", () => {
    const source = readFileSync(path.join(repoRoot, "instrumentation-client.ts"), "utf8");
    expect(source).toContain('path: "/api/admin/login"');
    expect(source).toContain('method: "POST"');
  });
});
