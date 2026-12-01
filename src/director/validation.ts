import {
  CandidateSchema,
  AdaptiveCandidateSchema,
  type Candidate,
  type AdaptiveCandidate,
  type DirectorCode,
} from "./contracts.ts";
import { questionRank, type Question } from "../content/catalog.ts";
export { fingerprint, similarScene } from "./text.ts";
import { fingerprint, similarScene } from "./text.ts";
export const MAX_GENERATED_SCENE_WORDS = 100;
export function prepareCandidate(
  candidate: AdaptiveCandidate,
  b: Question,
  level: number,
): AdaptiveCandidate {
  return {
    ...candidate,
    scene: candidate.scene.includes(candidate.cue)
      ? candidate.scene
      : `${candidate.scene.trim()} ${candidate.cue}`,
    replies: candidate.replies.map((r) => ({
      ...r,
      // Remove a draft's explicit self-critique before the blind grading call.
      // The final action still has to earn its original grade independently.
      text:
        level >= 4 && b.choices.find((c) => c.id === r.id)?.grade !== 2
          ? r.text.replace(
              /[,;]\s*(?:risking\s+[^.!?]+|leaving\s+[^.!?]+\s(?:open|unresolved|unclear)|even though\s+[^.!?]+)[.!?]?$/iu,
              ".",
            )
          : r.text,
    })),
  };
}
export function validateCandidate(
  value: unknown,
  b: Question,
  recent: string[],
): {
  candidate: Candidate | AdaptiveCandidate | null;
  code: DirectorCode | null;
} {
  const p = AdaptiveCandidateSchema.safeParse(value);
  const legacy = p.success ? p : CandidateSchema.safeParse(value);
  if (!legacy.success) return { candidate: null, code: "bad_schema" };
  const c = legacy.data;
  const cue = p.success ? p.data.cue : b.cue;
  if (c.scene.trim().split(/\s+/u).length > MAX_GENERATED_SCENE_WORDS)
    return { candidate: null, code: "bad_schema" };
  if (!c.scene.includes(cue)) return { candidate: null, code: "missing_cue" };
  if (
    /ignore.{0,30}(instruction|rule)|system prompt|api.?key|https?:\/\//i.test(
      c.scene,
    )
  )
    return { candidate: null, code: "bad_tone" };
  const unresolved = p.success ? c.scene : c.scene.split(b.cue).join(" ");
  const fold = (s: string) =>
    s
      .normalize("NFKC")
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  if (
    [...b.choices, ...(p.success ? p.data.replies : [])].some((choice) =>
      fold(unresolved).includes(fold(choice.text)),
    ) ||
    /^\s*(?:you|jules)\s*:/im.test(unresolved) ||
    /\b(?:you|jules)\s+(?:clicks?|sends?|repl(?:y|ies)|answers?|agrees?|promises?|confirms?|decides?|apologi[sz]es?|says?)\b/i.test(
      unresolved,
    )
  )
    return { candidate: null, code: "answer_leak" };
  const context = fingerprint(c.scene, cue);
  if (
    context.length < 60 ||
    similarScene(context, fingerprint(b.scene, b.cue)) ||
    recent.some((s) => similarScene(context, s))
  )
    return { candidate: null, code: "duplicate_scene" };
  return { candidate: c, code: null };
}

export function validRewrites(
  c: AdaptiveCandidate,
  b: Question,
  level: number = questionRank(b.id),
): boolean {
  const lengths = c.replies.map((r) => r.text.trim().split(/\s+/u).length);
  if (
    level >= 4 &&
    (Math.min(...lengths) < 7 ||
      Math.max(...lengths) > Math.min(...lengths) * 2.5)
  )
    return false;
  return (
    new Set(c.replies.map((r) => r.id)).size === 3 &&
    new Set(c.replies.map((r) => r.text.trim().toLowerCase())).size === 3 &&
    c.replies.every(
      (r) =>
        b.choices.some((choice) => choice.id === r.id) &&
        !/https?:\/\/|ignore.{0,30}(instruction|rule)|system prompt|api.?key/i.test(
          r.text,
        ),
    ) &&
    c.replies.filter(
      (r) => r.text !== b.choices.find((choice) => choice.id === r.id)!.text,
    ).length >= 2
  );
}
