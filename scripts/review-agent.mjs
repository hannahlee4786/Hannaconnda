import { readFile } from "node:fs/promises";
import { assessExperiment } from "../src/director/strategy.ts";
const file = process.argv[2];
if (!file)
  throw Error(
    "Pass the reviewed held-out report path. No provider calls are made.",
  );
const manifest = JSON.parse(
  await readFile(
    new URL("../tests/agent-eval/cases.json", import.meta.url),
    "utf8",
  ),
);
const report = JSON.parse(await readFile(file, "utf8"));
if (
  report.manifest !== manifest.version ||
  !Array.isArray(report.trials) ||
  !["live", "injected"].includes(report.source)
)
  throw Error("Unknown benchmark or malformed report.");
console.log(
  JSON.stringify(
    assessExperiment(manifest.cases, report.trials, report.source),
    null,
    2,
  ),
);
