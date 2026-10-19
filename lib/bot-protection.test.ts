import { afterEach, describe, expect, it, vi } from "vitest";

const checkBotId = vi.fn();

vi.mock("botid/server", () => ({
  checkBotId: (...args: unknown[]) => checkBotId(...args),
}));

describe("bot protection", () => {
  const previousDisabled = process.env.BOTID_DISABLED;
  const previousBypass = process.env.BOTID_BYPASS_SECRET;

  afterEach(() => {
    if (previousDisabled === undefined) delete process.env.BOTID_DISABLED;
    else process.env.BOTID_DISABLED = previousDisabled;
    if (previousBypass === undefined) delete process.env.BOTID_BYPASS_SECRET;
    else process.env.BOTID_BYPASS_SECRET = previousBypass;
    checkBotId.mockReset();
    vi.resetModules();
  });

  it("is enabled by default", async () => {
    delete process.env.BOTID_DISABLED;
    const { isBotProtectionEnabled } = await import("./bot-protection");
    expect(isBotProtectionEnabled()).toBe(true);
  });

  it("is disabled when BOTID_DISABLED=1", async () => {
    process.env.BOTID_DISABLED = "1";
    const { isBotProtectionEnabled, assertHumanRequest } = await import(
      "./bot-protection"
    );
    expect(isBotProtectionEnabled()).toBe(false);
    await assertHumanRequest();
    expect(checkBotId).not.toHaveBeenCalled();
  });

  it("rejects bots when enabled", async () => {
    delete process.env.BOTID_DISABLED;
    checkBotId.mockResolvedValue({ isBot: true });
    const { assertHumanRequest, BOT_DENIED_MESSAGE } = await import(
      "./bot-protection"
    );
    await expect(assertHumanRequest()).rejects.toMatchObject({
      name: "BotDeniedError",
      message: BOT_DENIED_MESSAGE,
    });
  });

  it("allows humans when enabled", async () => {
    delete process.env.BOTID_DISABLED;
    checkBotId.mockResolvedValue({ isBot: false });
    const { assertHumanRequest } = await import("./bot-protection");
    await expect(assertHumanRequest()).resolves.toBeUndefined();
  });

  it("skips BotID when a valid bypass header is present", async () => {
    delete process.env.BOTID_DISABLED;
    process.env.BOTID_BYPASS_SECRET = "test-bypass-secret";
    const { assertHumanRequest, BOTID_BYPASS_HEADER } = await import(
      "./bot-protection"
    );
    const request = new Request("https://example.com/api/pages", {
      method: "POST",
      headers: { [BOTID_BYPASS_HEADER]: "test-bypass-secret" },
    });
    await expect(assertHumanRequest(request)).resolves.toBeUndefined();
    expect(checkBotId).not.toHaveBeenCalled();
  });

  it("ignores an invalid bypass header", async () => {
    delete process.env.BOTID_DISABLED;
    process.env.BOTID_BYPASS_SECRET = "test-bypass-secret";
    checkBotId.mockResolvedValue({ isBot: true });
    const { assertHumanRequest, BOTID_BYPASS_HEADER } = await import(
      "./bot-protection"
    );
    const request = new Request("https://example.com/api/pages", {
      method: "POST",
      headers: { [BOTID_BYPASS_HEADER]: "wrong" },
    });
    await expect(assertHumanRequest(request)).rejects.toMatchObject({
      name: "BotDeniedError",
    });
  });
});
