import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const files = [
  {
    name: "01-pip-screen.tsx",
    source: "src/ui/first-promotion/team-desk.tsx",
    purpose:
      "Pip's playable screen: assignment, original report, token spending and job completion.",
    show: "train(); the Job report section; Choose Pip's next skill.",
    explain:
      "The player inspects failed checks and chooses training for the next job. The old report stays unchanged.",
  },
  {
    name: "02-pip-training.ts",
    source: "src/team/attributes.ts",
    purpose:
      "Defines Pip's five attributes, token balance, derived levels and upgrade instructions.",
    show: "attributeLevels(); attributeLessons(); attributePolicy(); ATTRIBUTE_UPGRADES.",
    explain:
      "Upgrades change saved instructions and simulated capabilities; the underlying model weights do not change.",
  },
  {
    name: "03-pip-ai-controller.ts",
    source: "src/server/team.ts",
    purpose:
      "The server-side controller that asks the model to choose bounded actions for Pip and the crew.",
    show: "packet(); directTeam(); the operation === assignment branch and its two calls.",
    explain:
      "Preparation gets real simulated receipts. A second model stage uses those observations to choose the remaining work.",
  },
  {
    name: "04-pip-tools-and-evaluation.ts",
    source: "src/team/simulation.ts",
    purpose:
      "Executes the proposed tools and independently checks evidence, timing, dependencies and handoffs.",
    show: "execute(); the read/work/report branches; the check() calls for task requirements.",
    explain:
      "Training affects actual tool behavior. Code evaluates the chosen operations; the model does not grade itself.",
  },
  {
    name: "05-gameplay-and-token-rewards.ts",
    source: "src/core/career.ts",
    purpose:
      "Connects gameplay to Pip: valid career transitions, correct-answer tokens and guarded training purchases.",
    show: "reduceCareer(); team-upgrade; team-start attributes snapshot; choice.grade === 2 reward.",
    explain:
      "Correct office replies fund training. Balance, level-cap and revision checks protect purchases and exactly-once scoring.",
  },
];
const check = process.argv.includes("--check");
if (!check) mkdirSync("presentation", { recursive: true });
const stale = [];
for (const item of files) {
  const header = `/**\n * PRESENTATION COPY ${item.name.slice(0, 2)} - reading only; not part of the app build.\n * Original: ${item.source}\n *\n * PURPOSE: ${item.purpose}\n * SHOW: ${item.show}\n * SAY: ${item.explain}\n *\n * This is a source snapshot with an introductory comment, not a runnable module.\n * Imports retain their original locations. Edit the original, then run:\n * npm run presentation:refresh\n */\n\n`;
  const path = `presentation/${item.name}`;
  const expected = header + readFileSync(item.source, "utf8");
  if (check) {
    let actual;
    try {
      actual = readFileSync(path, "utf8");
    } catch {
      actual = null;
    }
    if (actual !== expected) stale.push(path);
  } else writeFileSync(path, expected);
}
if (stale.length) {
  console.error(
    `Refresh presentation copies with npm run presentation:refresh:\n${stale.join("\n")}`,
  );
  process.exitCode = 1;
} else
  console.log(
    `Presentation: ${files.length} annotated source copies ${check ? "match the current code" : "refreshed"}.`,
  );
