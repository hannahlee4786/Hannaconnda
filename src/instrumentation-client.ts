import { initBotId } from "botid/client/core";
// Local production builds retain the loopback-only review flow. The public
// server always verifies BotID independently; this is not a server-side bypass.
if (!["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)) {
  initBotId({
    protect: [
      { path: "/api/team", method: "POST" },
      { path: "/api/director", method: "POST" },
      { path: "/api/director/session", method: "POST" },
    ],
  });
}
