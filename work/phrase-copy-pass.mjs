import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";
const path = "src/content/later-career.ts",
  src = readFileSync(path, "utf8"),
  file = ts.createSourceFile(path, src, ts.ScriptTarget.Latest, true);
const changes = [];
const roots = {
  wheel: "wheel",
  drop_ball: "dropped the ball",
  chickens: "chickens",
  bandwidth: "bandwidth",
  move_needle: "needle",
  circle_back: "circle back",
  boil_ocean: "ocean",
  touch_base: "touch base",
  take_offline: "offline",
  north_star: "north star",
  plate: "step up",
  devils_advocate: "advocate",
  low_fruit: "fruit",
  growing_pains: "growing pains",
};
const prefixes = {
  wheel: "Don't reinvent the wheel: ",
  drop_ball: "I dropped the ball. ",
  chickens: "Don't count our chickens yet. ",
  bandwidth: "With our bandwidth, ",
  move_needle: "To move the needle, ",
  circle_back: "Let's circle back: ",
  boil_ocean: "Don't boil the ocean: ",
  touch_base: "Let's touch base: ",
  north_star: "Our north star: ",
  plate: "I'll step up to the plate. ",
  devils_advocate: "To play devil's advocate, ",
};
function replace(node, text) {
  changes.push({
    start: node.getStart(file),
    end: node.end,
    text: JSON.stringify(text),
  });
}
function rewrite(node) {
  if (
    ts.isArrayLiteralExpression(node) &&
    node.elements.length === 13 &&
    node.elements.every(
      (e) => ts.isStringLiteral(e) || e.kind === ts.SyntaxKind.NullKeyword,
    )
  ) {
    const e = node.elements,
      values = e.map((x) => (ts.isStringLiteral(x) ? x.text : null)),
      topic = values[0];
    if (!["dev", "mara", "robin", "jo"].includes(values[1])) return;
    let phrase = values[3];
    const overrides = {
      "Credit belongs in the room": null,
      "Give the credit accurately": null,
      "A correction without a target": "news_flash",
      "The accountability does not outsource": "plate",
      "Disagreement without a scapegoat": "drop_ball",
      "An executive headline": "chickens",
    };
    if (topic in overrides) {
      phrase = overrides[topic];
      replace(e[3], phrase);
    }
    if (!phrase) return;
    if (phrase === "news_flash") {
      replace(e[8], "News flash, buddy. Check a calendar before replying all.");
      return;
    }
    const text = [values[4], ...values.slice(6, 9)].join(" ").toLowerCase();
    if (roots[phrase] && !text.includes(roots[phrase])) {
      const prefix =
        phrase === "take_offline"
          ? topic === "Private feedback, public repair"
            ? "Take performance feedback offline. "
            : "Don't take this offline. "
          : prefixes[phrase];
      if (prefix) replace(e[6], prefix + values[6]);
    }
  }
  if (
    ts.isPropertyAssignment(node) &&
    ts.isObjectLiteralExpression(node.initializer)
  ) {
    const entries = Object.fromEntries(
      node.initializer.properties
        .filter(ts.isPropertyAssignment)
        .map((p) => [p.name.getText(file), p]),
    );
    if (
      entries.phrase &&
      entries.fit &&
      entries.scene &&
      ts.isStringLiteral(entries.phrase.initializer) &&
      ts.isStringLiteral(entries.fit.initializer)
    ) {
      const phrase = entries.phrase.initializer.text,
        fit = entries.fit.initializer;
      if (
        !entries.scene.initializer.text.toLowerCase().includes(roots[phrase]) &&
        !fit.text.toLowerCase().includes(roots[phrase])
      )
        replace(
          fit,
          (phrase === "take_offline"
            ? "Don't take this offline. "
            : (prefixes[phrase] ?? "")) + fit.text,
        );
    }
  }
  ts.forEachChild(node, rewrite);
}
rewrite(file);
let out = src;
for (const c of changes.sort((a, b) => b.start - a.start))
  out = out.slice(0, c.start) + c.text + out.slice(c.end);
writeFileSync(path, out);
console.log(`Edited ${changes.length} phrase lines/tags`);
