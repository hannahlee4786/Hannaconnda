import { z } from "zod";
import {
  BOARD_BY_ID,
  PRIORITY_BOARDS,
  type PriorityBoard,
} from "../content/priority-board.ts";
import type { GameState } from "../contracts/first-promotion.ts";

export const BoardPlanSchema = z.strictObject({
  id: z.string().min(1).max(100),
  boardId: z.string().refine((id) => !!BOARD_BY_ID[id]),
  before: z.strictObject({
    attempt: z.number().int().min(1),
    completed: z.number().int().min(0).max(6),
    readiness: z.number().int().min(0).max(12),
    warnings: z.union([z.literal(0), z.literal(1)]),
  }),
  order: z
    .array(z.enum(["a", "b", "c", "d"]))
    .length(4)
    .refine((ids) => new Set(ids).size === 4),
});
export type BoardPlan = z.infer<typeof BoardPlanSchema>;
export function boardFor(
  game: Pick<GameState, "rank" | "attempt" | "completed">,
): PriorityBoard {
  const options = PRIORITY_BOARDS.filter((b) => b.rank === game.rank);
  return options[
    (game.attempt + Math.max(0, game.completed - 1) - 1) % options.length
  ];
}
export function evaluatePlan(board: PriorityBoard, order: readonly string[]) {
  if (
    order.length !== 4 ||
    new Set(order).size !== 4 ||
    order.some((id) => !board.tasks.some((t) => t.id === id))
  )
    throw new Error("Invalid task order");
  let elapsed = 0;
  const timeline = order.map((id) => {
    const task = board.tasks.find((t) => t.id === id)!;
    const start = elapsed;
    elapsed += task.minutes;
    return { ...task, start, end: elapsed };
  });
  const checks = board.rules.map((rule) => ({
    rule,
    met:
      rule.kind === "before"
        ? order.indexOf(rule.first) < order.indexOf(rule.second)
        : timeline.find((t) => t.id === rule.task)!.end <= rule.by,
  }));
  const met = checks.filter((c) => c.met).length;
  return {
    timeline,
    checks,
    met,
    grade: (met === checks.length ? 2 : met === 2 ? 1 : 0) as 0 | 1 | 2,
  };
}
export function ruleText(
  board: PriorityBoard,
  rule: PriorityBoard["rules"][number],
): string {
  const title = (id: string) => board.tasks.find((t) => t.id === id)!.title;
  return rule.kind === "before"
    ? `“${title(rule.first)}” before “${title(rule.second)}”.`
    : `Finish “${title(rule.task)}” by minute ${rule.by}.`;
}
