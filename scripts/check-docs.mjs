import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { PHRASES, QUESTIONS } from "../src/content/catalog.ts";

const trackedFiles = execFileSync("git", ["ls-files", "-z"], {
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean);
const tracked = new Set(trackedFiles);
const files = trackedFiles.filter((file) => file.endsWith(".md"));
const errors = [];
let links = 0;
for (const file of files) {
  const body = readFileSync(file, "utf8");
  for (const match of body.matchAll(
    /!?\[[^\]]*\]\((<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\)/g,
  )) {
    const target = match[1].replace(/^<|>$/g, "");
    if (/^[a-z][a-z\d+.-]*:/i.test(target) || target.startsWith("#")) continue;
    const path = decodeURIComponent(target.split(/[?#]/)[0]);
    if (!path) continue;
    links++;
    const resolved = resolve(dirname(file), path);
    const repoPath = relative(process.cwd(), resolved).replaceAll("\\", "/");
    if (isAbsolute(path) || repoPath === ".." || repoPath.startsWith("../")) {
      errors.push(`${file}: non-portable local link ${path}`);
    } else if (
      !existsSync(resolved) ||
      (!tracked.has(repoPath) &&
        !trackedFiles.some((entry) => entry.startsWith(repoPath + "/")))
    ) {
      errors.push(`${file}: missing or untracked ${path}`);
    }
  }
}
// These are the maintained, judge-facing summaries. Dated reports keep their
// historical counts, so changing the catalog must not rewrite old evidence.
for (const file of [
  "README.md",
  "docs/README.md",
  "docs/FEATURES.md",
  "docs/IMPLEMENTATION_STATUS.md",
  "docs/ARCHITECTURE.md",
  "docs/QA_AND_DEMO.md",
  "docs/PRESENTATION_STUDY_GUIDE.md",
]) {
  const body = readFileSync(file, "utf8");
  if (
    !body.includes(`${PHRASES.length} phrase`) &&
    !body.includes(`${PHRASES.length} cards`)
  )
    errors.push(`${file}: missing current phrase count (${PHRASES.length})`);
  if (
    [
      "README.md",
      "docs/README.md",
      "docs/FEATURES.md",
      "docs/IMPLEMENTATION_STATUS.md",
      "docs/ARCHITECTURE.md",
      "docs/PRESENTATION_STUDY_GUIDE.md",
    ].includes(file) &&
    !new RegExp(`${QUESTIONS.length} (authored )?questions`).test(body)
  )
    errors.push(
      `${file}: missing current question count (${QUESTIONS.length})`,
    );
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else
  console.log(
    `Documentation: ${files.length} tracked Markdown files, ${links} local links, and current catalog counts checked.`,
  );
