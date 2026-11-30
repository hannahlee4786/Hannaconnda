import {
  accessMode,
  publicAccess,
  sameOrigin,
  readSession,
  mintSession,
  privateVisitor,
  SESSION_COOKIE,
} from "../../../../server/public-access.ts";
import { directorConfig } from "../../../../server/budget.ts";
import { allowSessionMint } from "../../../../server/redis.ts";
import { humanBrowser } from "../../../../server/bot-check.ts";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (!sameOrigin(request))
    return Response.json({ error: "origin_denied" }, { status: 403, headers });
  if (accessMode() === "local")
    return Response.json({ enabled: false }, { headers });
  const access = publicAccess(),
    config = directorConfig();
  if (!access || !config?.store)
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  if (!(await humanBrowser()))
    return Response.json(
      { error: "verification_required" },
      { status: 403, headers },
    );
  const prior = readSession(request, access.secret);
  if (prior) return Response.json({ enabled: true }, { headers });
  const session = mintSession(access.secret),
    visitor = privateVisitor(request, access.secret, session.id);
  if (!visitor)
    return Response.json(
      { error: "verification_required" },
      { status: 403, headers },
    );
  try {
    if (!(await allowSessionMint(config.store, visitor.ip)))
      return Response.json({ error: "rate_limited" }, { status: 429, headers });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  }
  return Response.json(
    { enabled: true },
    {
      headers: {
        ...headers,
        "Set-Cookie": `${SESSION_COOKIE}=${session.token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`,
      },
    },
  );
}
