import {
  accessMode,
  sameOrigin,
  publicAccess,
  readSession,
  privateVisitor,
} from "../../../server/public-access.ts";
import { humanBrowser } from "../../../server/bot-check.ts";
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
export const maxDuration = 40;
const Input = z.strictObject({
  requestId: z.string().uuid(),
  blueprintId: z.string().max(100),
  game: GameSchema,
});
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json(
      { error: "origin_denied" },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  let visitor;
  if (accessMode() === "public") {
    const access = publicAccess();
    if (!access)
      return Response.json({ error: "unavailable" }, { status: 503 });
    const session = readSession(request, access.secret);
    if (
      !session ||
      !(visitor = privateVisitor(request, access.secret, session))
    )
      return Response.json({ error: "session_required" }, { status: 401 });
    if (!(await humanBrowser()))
      return Response.json({ error: "verification_required" }, { status: 403 });
  }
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
      Date.now(),
      visitor,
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
    await complete(config, requestId, result, visitor);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(unavailable("budget"), {
      headers: { "Cache-Control": "no-store" },
    });
  }
}
