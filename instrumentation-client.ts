import { initBotId } from "botid/client/core";

initBotId({
  protect: [
    { path: "/api/pages", method: "POST" },
    { path: "/api/visit", method: "POST" },
  ],
});
