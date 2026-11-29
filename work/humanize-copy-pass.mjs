import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";
const path = "src/content/later-career.ts",
  src = readFileSync(path, "utf8"),
  file = ts.createSourceFile(path, src, ts.ScriptTarget.Latest, true),
  changes = [];
const fits = {
  "The reusable template":
    "Let's not reinvent the wheel. Keep the approval steps and update the owner list.",
  "The wrong version reached the team":
    "I dropped the ball and sent the old checklist. I'll replace it and tell the team before they start.",
  "A lead cannot clone Tuesday":
    "We don't have the bandwidth for both. Keep the repair today; can the prototype move to Thursday?",
  "A meeting with one purpose":
    "Robin and Jo can touch base before today's upload and settle the name. No wider meeting needed.",
  "Two departments, one launch":
    "Our north star is trained support at launch. Approve Wednesday, fund training and explain the change.",
  "Bad news before the deadline":
    "Flag the risk today. Let's circle back tomorrow with the revised forecast.",
  "A process that has become the project":
    "Let's not boil the ocean. Fix this quarter's approval bottleneck and leave the other tools alone.",
  "The exception needs a record":
    "I'll step up to the plate: approve one week, with an owner and a review date.",
  "Disagreement without a scapegoat":
    "I dropped the ball on that dependency. I'll include it and send the corrected forecast today.",
  "The missing downstream cost":
    "Will this move the needle? Show both teams' hours: the change adds four overall.",
  "What can we say today?":
    "Flag the risk for today's staffing decision. Circle back tomorrow with the estimate.",
  "The approval record":
    "I'll step up to the plate: correct the one-week limit, name the owner and tell the team now.",
  "The promise matters more than Friday":
    "Accuracy is our north star. Delay a week and tell the client why.",
  "The accountability does not outsource":
    "We'll step up to the plate: explain the impact and give a next update while the supplier repairs it.",
  "The service commitment remains ours":
    "We'll step up to the plate on updates: tell customers now and check back after the supplier's 2 p.m. update.",
  "The funding vote":
    "Will it move the needle on retention? Fund reliability; that's where the evidence points.",
};
function replace(node, text) {
  changes.push({
    start: node.getStart(file),
    end: node.end,
    text: JSON.stringify(text),
  });
}
function visit(node) {
  if (
    ts.isArrayLiteralExpression(node) &&
    node.elements.length === 13 &&
    node.elements.every(
      (e) => ts.isStringLiteral(e) || e.kind === ts.SyntaxKind.NullKeyword,
    )
  ) {
    const e = node.elements,
      topic = e[0].text;
    if (fits[topic]) replace(e[6], fits[topic]);
  }
  if (ts.isStringLiteral(node)) {
    // Concrete alternatives to formal feedback; facts and grades stay fixed.
    const replacements = {
      "You offer an authorized tradeoff and protect the required check.":
        "You suggest a change Mara can approve and keep the required check.",
      "Private reassurance leaves the authoritative record wrong or incomplete.":
        "A private message doesn't fix the shared record.",
      "An announcement cannot replace the missing correction.":
        "Announcing it doesn't fix the wrong record.",
      "You protect privacy and preserve operational ownership.":
        "You keep personal feedback private and name someone to handle the repair.",
      "You make the valid decision reach the people who must act on it.":
        "You give the people doing the work a clear, accurate plan.",
    };
    if (replacements[node.text]) replace(node, replacements[node.text]);
    else if (node.text.includes("rota"))
      replace(node, node.text.replace(/\brota\b/g, "schedule"));
  }
  ts.forEachChild(node, visit);
}
visit(file);
let out = src;
for (const c of changes.sort((a, b) => b.start - a.start))
  out = out.slice(0, c.start) + c.text + out.slice(c.end);
writeFileSync(path, out);
console.log(changes.length, "humanize copy edits");
