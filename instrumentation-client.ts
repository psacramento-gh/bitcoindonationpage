import { initBotId } from "botid/client/core";

// Mirror server kill switch. Firewall "Bot Protection" / "AI Bots" do not control this.
// Set NEXT_PUBLIC_BOTID_DISABLED=1 together with BOTID_DISABLED=1 when allowing agents.
// Administrator login is included so the browser attaches a BotID token. The password
// check and the application rate limit remain in the login route.
if (process.env.NEXT_PUBLIC_BOTID_DISABLED !== "1") {
  initBotId({
    protect: [
      { path: "/api/pages", method: "POST" },
      { path: "/api/visit", method: "POST" },
      { path: "/api/reports", method: "POST" },
      { path: "/api/admin/login", method: "POST" },
    ],
  });
}
