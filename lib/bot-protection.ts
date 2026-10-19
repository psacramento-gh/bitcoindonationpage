import { checkBotId } from "botid/server";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js";
import { timingSafeEqualHex } from "@/lib/crypto";

/** Returned to clients when BotID classifies the request as automated. */
export const BOT_DENIED_MESSAGE =
  "We couldn’t verify this browser. Please try again in a regular browser.";

/** Header used with `BOTID_BYPASS_SECRET` to skip BotID for automated testing. */
export const BOTID_BYPASS_HEADER = "x-botid-bypass";

/**
 * Application BotID is enforced in code via `checkBotId()`.
 * It is independent of Firewall managed rules such as "Bot Protection" and "AI Bots".
 * Toggle with `BOTID_DISABLED=1` (or use `BOTID_BYPASS_SECRET` for one-off test traffic).
 */
export function isBotProtectionEnabled(): boolean {
  return process.env.BOTID_DISABLED !== "1";
}

export function hasValidBotIdBypass(request: Request): boolean {
  const expected = process.env.BOTID_BYPASS_SECRET?.trim();
  if (!expected) return false;
  const provided = request.headers.get(BOTID_BYPASS_HEADER)?.trim();
  if (!provided) return false;
  return timingSafeEqualHex(
    bytesToHex(sha256(utf8ToBytes(`botid-bypass:v1:${provided}`))),
    bytesToHex(sha256(utf8ToBytes(`botid-bypass:v1:${expected}`)))
  );
}

export async function assertHumanRequest(request?: Request): Promise<void> {
  if (!isBotProtectionEnabled()) return;
  if (request && hasValidBotIdBypass(request)) return;
  try {
    const verification = await checkBotId();
    if (verification.isBot) {
      const error = new Error(BOT_DENIED_MESSAGE);
      error.name = "BotDeniedError";
      throw error;
    }
  } catch (error) {
    if (error instanceof Error && error.name === "BotDeniedError") {
      throw error;
    }
    // BotID is unavailable in some local/test environments; fail closed only when it
    // positively classifies a bot.
  }
}
