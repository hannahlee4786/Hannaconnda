import { writeFile, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { taskFor, defaultBrief } from "../src/team/tasks.ts";
import {
  authoredProgram,
  execute,
  compareRuns,
  evaluationTasks,
} from "../src/team/simulation.ts";
const rows = [];
for (let rank = 1; rank <= 7; rank++)
  for (let variant = 0; variant < 3; variant++) {
    const t = taskFor(rank, variant),
      b = defaultBrief(rank);
    b.autonomy = "independent";
    if (rank >= 4) b.owners = ["pip", "pip", "ada", "ada"];
    const tasks = evaluationTasks(t, variant);
    const before = tasks.map((x) => execute(x, b, authoredProgram(x, b)));
    const after = tasks.map((x) =>
      execute(x, b, authoredProgram(x, b, ["verify"])),
    );
    const input = {
      id: randomUUID(),
      parent: 0,
      lesson: "verify",
      evidenceId: t.id,
      source: "fixture",
      before,
    };
    rows.push({
      rank,
      variant,
      positive: compareRuns({ ...input, after }),
      overfit: compareRuns({
        ...input,
        after: [after[0], before[1], after[2]],
      }),
      tie: compareRuns({ ...input, after: before }),
    });
  }
const report = {
  source: "fixture",
  date: new Date().toISOString(),
  description:
    "Designed authored-policy comparisons; no provider calls and no claim of live improvement.",
  comparisons: rows.length * 3,
  positiveAccepted: rows.filter((r) => r.positive.accepted).length,
  overfitRejected: rows.filter((r) => !r.overfit.accepted).length,
  tiesRejected: rows.filter((r) => !r.tie.accepted).length,
  rows,
};
await mkdir("outputs", { recursive: true });
await writeFile(
  "outputs/team-offline-evaluation.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify({ ...report, rows: undefined }, null, 2));
if (report.overfitRejected !== 21 || report.tiesRejected !== 21)
  process.exitCode = 1;
