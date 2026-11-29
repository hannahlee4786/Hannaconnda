import { z } from "zod";
import { GameSchema } from "../../../contracts/first-promotion.ts";
import { validGame } from "../../../persistence/save.ts";
import { offers, nextKind } from "../../../core/career.ts";
import { canStart } from "../../../core/world.ts";
import { STRATEGY_VERSION } from "../../../director/contracts.ts";
import { directEncounter } from "../../../server/director.ts";
import { configuredProvider, limitedText } from "../../../server/provider.ts";
import {
  directorConfig,
  reserve,
  requestHash,
  complete,
} from "../../../server/budget.ts";
export const runtime = "nodejs";
const Input = z.strictObject({
  requestId: z.string().uuid(),
  blueprintId: z.string().max(100),
  game: GameSchema,
});
export async function POST(request: Request) {
  const url = new URL(request.url),
    origin = request.headers.get("origin"),
    host = request.headers.get("host");
  let incoming: URL;
  try {
    incoming = new URL(`${url.protocol}//${host}`);
  } catch {
    return Response.json({ error: "local_only" }, { status: 403 });
  }
  // Local review build only. Public hosting needs authenticated server-side sessions and a shared budget store.
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(incoming.hostname) ||
    origin !== incoming.origin
  )
    return Response.json({ error: "local_only" }, { status: 403 });
  let body: unknown;
  try {
    body = JSON.parse(await limitedText(new Response(request.body), 64000));
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const parsed = Input.safeParse(body);
  if (!parsed.success)
    return Response.json({ error: "invalid_request" }, { status: 400 });
  const { game, blueprintId, requestId } = parsed.data;
  if (
    !validGame(game) ||
    game.phase !== "office" ||
    nextKind(game) !== "ordinary" ||
    !offers(game).some((q) => q.id === blueprintId) ||
    !canStart(game, blueprintId)
  )
    return Response.json({ error: "stale_or_illegal" }, { status: 409 });
  const unavailable = (code: "unavailable" | "budget") => ({
    encounter: null,
    trace: {
      requestId,
      blueprintId,
      status: "unavailable",
      codes: [code],
      calls: 0,
      elapsedMs: 0,
      inputTokens: 0,
      outputTokens: 0,
      strategyVersion: STRATEGY_VERSION,
    },
  });
  const config = directorConfig();
  if (!config)
    return Response.json(unavailable("unavailable"), {
      headers: { "Cache-Control": "no-store" },
    });
  try {
    const reservation = await reserve(
      config,
      requestId,
      requestHash({ game, blueprintId }),
    );
    if (reservation.kind === "cached")
      return Response.json(reservation.result, {
        headers: { "Cache-Control": "no-store" },
      });
    if (reservation.kind === "denied")
      return Response.json(unavailable("budget"));
    const result = await directEncounter(
      game,
      blueprintId,
      requestId,
      configuredProvider(config),
      request.signal,
    );
    await complete(config, requestId, result);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(unavailable("budget"), {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
