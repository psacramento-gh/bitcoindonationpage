import { checkBotId } from "botid/server";

/** Returned to clients when BotID classifies the request as automated. */
export const BOT_DENIED_MESSAGE =
  "We couldn’t verify this browser. Please try again in a regular browser.";

export async function assertHumanRequest(): Promise<void> {
  if (process.env.BOTID_DISABLED === "1") return;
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
