import { PRIORITY_BOARDS } from "../src/content/priority-board.ts";
import ts from "typescript";
import { readFile, writeFile } from "node:fs/promises";
import { QUESTIONS, PHRASES, PEOPLE } from "../src/content/catalog.ts";
const sections = [
  "# Game copy for review",
  "Player-facing wording from the current authored game. Phrase wording, clues, grades and controls retain their meanings. UI fragments below come from conditional source text; rendered browser checks verify how they appear together. This is an editorial export, not evidence of independent content grading.",
];
sections.push(
  "## Phrasebook",
  ...PHRASES.map(
    (p) =>
      `### ${p.text}\n\n${p.meaning}\n\nFits when: ${p.fit}\n\nWatch out: ${p.misuse}`,
  ),
);
sections.push(
  "## Cast",
  ...Object.values(PEOPLE).map(
    (p) => `### ${p.name}\n\n${p.role}\n\n${p.line}`,
  ),
);
for (const q of QUESTIONS)
  sections.push(
    `## ${q.id}: ${q.topic}\n\n${q.scene}\n\nRead the room: ${q.cue}\n\n${q.choices.map((c) => `- ${["Misfire", "Awkward", "Fit"][c.grade]}: ${c.text}\n\n  Reaction: ${c.reaction}\n\n  Why: ${c.explanation}`).join("\n\n")}`,
  );
sections.push(
  "## Priority Board scenarios",
  ...PRIORITY_BOARDS.map(
    (board) =>
      `### ${board.title} (rank ${board.rank})\n\n${board.brief}\n\n${board.tasks.map((t) => `- ${t.title} (${t.minutes} minutes): ${t.detail}`).join("\n")}\n\n${board.rules.map((r) => r.reason).join("\n\n")}`,
  ),
);
sections.push("## Interface wording");
for (const path of [
  "src/ui/first-promotion/game.tsx",
  "src/ui/first-promotion/priority-board.tsx",
  "src/ui/first-promotion/director-controls.tsx",
  "src/ui/first-promotion/office-world.tsx",
  "src/ui/first-promotion/office-art.tsx",
  "src/ui/first-promotion/store.ts",
  "src/app/layout.tsx",
  "src/app/privacy/page.tsx",
  "src/app/test/page.tsx",
]) {
  const source = await readFile(path, "utf8");
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true);
  const strings = new Set();
  function visit(node) {
    if (ts.isJsxText(node)) {
      const text = node.text.replace(/\s+/g, " ").trim();
      if (/[a-z]/i.test(text)) strings.add(text);
    }
    if (
      ts.isStringLiteral(node) &&
      node.text.length > 12 &&
      /\s/.test(node.text) &&
      !(
        ts.isJsxAttribute(node.parent) &&
        node.parent.name.getText(file) === "className"
      ) &&
      !/^[/#.]|^[a-z]+:\/\//i.test(node.text) &&
      !/^[a-z0-9-]+$/.test(node.text) &&
      !node.text.includes("${") &&
      !(
        ts.isCallExpression(node.parent) &&
        ts.isPropertyAccessExpression(node.parent.expression) &&
        ["closest", "matchMedia"].includes(node.parent.expression.name.text)
      )
    )
      strings.add(node.text);
    ts.forEachChild(node, visit);
  }
  visit(file);
  sections.push(
    `### ${path}\n\n${[...strings].map((s) => `- ${s.replace(/\n/g, " ")}`).join("\n")}`,
  );
}
await writeFile("outputs/game-copy.md", sections.join("\n\n") + "\n");
const later = QUESTIONS.filter((q) => /^r[3-7]_/.test(q.id));
await writeFile(
  "outputs/later-career-copy.md",
  `# Authored later-career copy\n\n${later.length} new reply items. Full phrasebook and interface copy are in game-copy.md. Independent content grading and playtesting remain open.\n\n` +
    later
      .map(
        (q) =>
          `## ${q.id}: ${q.topic}\n\n${q.scene}\n\n${q.cue}\n\n${q.choices.map((c) => `- ${["Misfire", "Awkward", "Fit"][c.grade]}: ${c.text}\n\n  ${c.reaction}\n\n  ${c.explanation}`).join("\n\n")}`,
      )
      .join("\n\n") +
    "\n",
);
