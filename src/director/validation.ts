import {
  CandidateSchema,
  type Candidate,
  type DirectorCode,
} from "./contracts.ts";
import type { Question } from "../content/catalog.ts";
export { fingerprint, similarScene } from "./text.ts";
import { fingerprint, similarScene } from "./text.ts";
export const MAX_GENERATED_SCENE_WORDS = 100;
export function validateCandidate(
  value: unknown,
  b: Question,
  recent: string[],
): { candidate: Candidate | null; code: DirectorCode | null } {
  const p = CandidateSchema.safeParse(value);
  if (!p.success) return { candidate: null, code: "bad_schema" };
  const c = p.data;
  if (c.scene.trim().split(/\s+/u).length > MAX_GENERATED_SCENE_WORDS)
    return { candidate: null, code: "bad_schema" };
  if (!c.scene.includes(b.cue)) return { candidate: null, code: "missing_cue" };
  if (
    /ignore.{0,30}(instruction|rule)|system prompt|api.?key|https?:\/\//i.test(
      c.scene,
    )
  )
    return { candidate: null, code: "bad_tone" };
  const unresolved = c.scene.split(b.cue).join(" ");
  const fold = (s: string) =>
    s
      .normalize("NFKC")
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  if (
    b.choices.some((choice) => fold(unresolved).includes(fold(choice.text))) ||
    /^\s*(?:you|jules)\s*:/im.test(unresolved) ||
    /\b(?:you|jules)\s+(?:clicks?|sends?|repl(?:y|ies)|answers?|agrees?|promises?|confirms?|decides?|apologi[sz]es?|says?)\b/i.test(
      unresolved,
    )
  )
    return { candidate: null, code: "answer_leak" };
  const context = fingerprint(c.scene, b.cue);
  if (
    context.length < 60 ||
    similarScene(context, fingerprint(b.scene, b.cue)) ||
    recent.some((s) => similarScene(context, s))
  )
    return { candidate: null, code: "duplicate_scene" };
  return { candidate: c, code: null };
}
