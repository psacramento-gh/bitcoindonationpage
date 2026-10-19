import { initBotId } from "botid/client/core";

// Mirror server kill switch. Firewall "Bot Protection" / "AI Bots" do not control this.
// Set NEXT_PUBLIC_BOTID_DISABLED=1 together with BOTID_DISABLED=1 when allowing agents.
if (process.env.NEXT_PUBLIC_BOTID_DISABLED !== "1") {
  initBotId({
    protect: [
      { path: "/api/pages", method: "POST" },
      { path: "/api/visit", method: "POST" },
      { path: "/api/reports", method: "POST" },
    ],
  });
}
