import { fingerprint, questionChecksum } from "./text.ts";
import { phraseInReply } from "./phrases.ts";
import { minorReplyAllowed } from "./reply-policy.ts";
import { INCUMBENT, CANDIDATE } from "./strategy.ts";
import { z } from "zod";
import {
  CONTENT_VERSION,
  PHRASE_BY_ID,
  QUESTION_BY_ID,
  questionRank,
} from "../content/catalog.ts";

export const STRATEGY_VERSION = "office-context-v1";
export const CodeSchema = z.enum([
  "bad_schema",
  "answer_leak",
  "missing_cue",
  "contradiction",
  "ambiguous_best",
  "bad_difficulty",
  "grade_mismatch",
  "bad_tone",
  "duplicate_scene",
  "timeout",
  "cancelled",
  "provider_error",
  "rate_limited",
  "budget",
  "unavailable",
]);
export type DirectorCode = z.infer<typeof CodeSchema>;
export const plain = (max: number) =>
  z
    .string()
    .min(1)
    .max(max)
    .refine((s) => !/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s));
export const CandidateSchema = z.strictObject({
  scene: plain(900),
  angle: plain(100),
});
export type Candidate = z.infer<typeof CandidateSchema>;
export const ReplyRewriteSchema = z.strictObject({
  id: plain(100),
  text: plain(220),
});
export const AdaptiveCandidateSchema = CandidateSchema.extend({
  cue: plain(200),
  replies: z.array(ReplyRewriteSchema).length(3),
});
export type AdaptiveCandidate = z.infer<typeof AdaptiveCandidateSchema>;
export const SceneCandidateSchema = CandidateSchema.extend({
  cue: plain(200),
  minorEdits: z.array(ReplyRewriteSchema).max(3),
});
export const PracticeFrameSchema = z.enum([
  "new-artifact",
  "new-audience",
  "new-handoff",
]);
export const PracticeEvidenceSchema = z.strictObject({
  level: z.number().int().min(1).max(8),
  mode: z.enum(["introduce", "revisit", "transfer"]),
  reframe: PracticeFrameSchema,
});
const AssessmentSchema = z.strictObject({
  id: plain(100),
  grade: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});
export const ReviewSchema = z.strictObject({
  verdict: z.enum(["accept", "reject"]),
  bestChoiceId: z.string().nullable(),
  requiredFactsPreserved: z.boolean(),
  reasons: z
    .array(
      z.enum([
        "missing_cue",
        "contradiction",
        "ambiguous_best",
        "bad_tone",
        "answer_leak",
      ]),
    )
    .max(4),
});
const ReviewedAssessmentSchema = AssessmentSchema.extend({
  reaction: plain(200),
  explanation: plain(400),
});
export const AdaptiveReviewSchema = ReviewSchema.extend({
  assessments: z.array(ReviewedAssessmentSchema).length(3),
  difficultyAppropriate: z.boolean(),
  distractorsPlausible: z.boolean(),
});
const ChoiceSchema = z.strictObject({
  id: plain(100),
  text: plain(600),
  grade: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  phraseId: z.string().nullable(),
  reaction: plain(300),
  explanation: plain(1000),
});
export const LegacyEncounterSchema = z.strictObject({
  requestId: plain(100),
  blueprintId: z.string().refine((id) => !!QUESTION_BY_ID[id]),
  contentVersion: z.literal(CONTENT_VERSION),
  strategyVersion: z.enum([INCUMBENT, CANDIDATE]),
  provider: z.enum(["openai", "groq", "injected"]),
  model: plain(100),
  question: z.strictObject({
    id: plain(100),
    npc: z.enum(["dev", "robin", "mara", "jo"]),
    topic: plain(200),
    scene: plain(900),
    cue: plain(600),
    skill: z.enum(["meaning", "timing", "audience", "accountability"]),
    choices: z.tuple([ChoiceSchema, ChoiceSchema, ChoiceSchema]),
  }),
  fingerprint: plain(1600),
});
export const EncounterSchema = LegacyEncounterSchema.extend({
  adaptation: PracticeEvidenceSchema.extend({
    version: z.literal("ranked-practice-v1"),
    checksum: z.string().regex(/^[0-9a-f]{8}$/),
    phraseTags: z.literal("literal").optional(),
    replyPolicy: z.literal("authored-minor").optional(),
    rank: z.number().int().min(1).max(7),
    observations: z.number().int().min(0).max(100000),
    assessments: z.tuple([
      AssessmentSchema,
      AssessmentSchema,
      AssessmentSchema,
    ]),
  }).optional(),
});
export type Encounter = z.infer<typeof EncounterSchema>;
export const TraceSchema = z.strictObject({
  requestId: plain(100),
  blueprintId: z.string().refine((id) => !!QUESTION_BY_ID[id]),
  status: z.enum(["accepted", "unavailable"]),
  codes: z.array(CodeSchema).max(8),
  calls: z.number().int().min(0).max(4),
  retryAfterMs: z.number().int().min(1000).max(86400000).optional(),
  elapsedMs: z.number().int().min(0).max(86400000),
  inputTokens: z.number().int().nonnegative().max(96000),
  outputTokens: z.number().int().nonnegative().max(6000),
  strategyVersion: z.enum([INCUMBENT, CANDIDATE]),
});
export type DirectorTrace = z.infer<typeof TraceSchema>;
export const DirectorMemorySchema = z.strictObject({
  proposals: z
    .array(
      z.strictObject({
        id: z.literal(CANDIDATE),
        parent: z.literal(INCUMBENT),
        status: z.literal("proposed"),
        evidence: z.array(CodeSchema).max(3),
        count: z.number().int().min(2).max(800),
        note: plain(250),
      }),
    )
    .max(1),
  mode: z.enum(["authored", "ai"]),
  requests: z.number().int().min(0).max(100000),
  recentScenes: z.array(plain(1600)).max(12),
  traces: z.array(TraceSchema).max(12),
  critiques: z
    .array(
      z.strictObject({
        blueprintId: z.string().refine((id) => !!QUESTION_BY_ID[id]),
        code: CodeSchema,
        count: z.number().int().min(1).max(100),
      }),
    )
    .max(8),
});
export function initialDirector(): z.infer<typeof DirectorMemorySchema> {
  return {
    proposals: [],
    mode: "authored",
    requests: 0,
    recentScenes: [],
    traces: [],
    critiques: [],
  };
}
export const PhraseObservationSchema = z.strictObject({
  phraseId: z.string().refine((id) => !!PHRASE_BY_ID[id]),
  skill: z.enum(["meaning", "timing", "audience", "accountability"]),
  alpha: z.number().min(1).max(100001),
  beta: z.number().min(1).max(100001),
  observations: z.number().int().min(1).max(100000),
  last: z.number().int().nonnegative().max(1000000),
  due: z.number().int().nonnegative().max(1000030),
  streak: z.number().int().min(0).max(100000),
});
export const QuestionObservationSchema = PhraseObservationSchema.omit({
  phraseId: true,
  skill: true,
}).extend({
  questionId: z.string().refine((id) => !!QUESTION_BY_ID[id]),
});
export function validEncounter(encounter: Encounter): boolean {
  const b = QUESTION_BY_ID[encounter.blueprintId],
    q = encounter.question;
  return (
    !!b &&
    q.id === b.id &&
    q.npc === b.npc &&
    q.topic === b.topic &&
    (encounter.adaptation ? q.cue.length <= 200 : q.cue === b.cue) &&
    q.skill === b.skill &&
    q.scene.includes(q.cue) &&
    encounter.fingerprint.length >= 60 &&
    encounter.fingerprint === fingerprint(q.scene, q.cue) &&
    q.choices.every((c, i) =>
      Object.entries(b.choices[i]).every(([key, value]) =>
        encounter.adaptation &&
        (["text", "reaction", "explanation"].includes(key) ||
          (key === "phraseId" && encounter.adaptation.phraseTags === "literal"))
          ? true
          : c[key as keyof typeof c] === value,
      ),
    ) &&
    (!encounter.adaptation ||
      (encounter.adaptation.rank === questionRank(b.id) &&
        (encounter.adaptation.replyPolicy !== "authored-minor" ||
          q.choices.every(
            (c, i) =>
              minorReplyAllowed(
                b.choices[i].text,
                c.text,
                b.choices[i].phraseId,
              ) &&
              c.reaction === b.choices[i].reaction &&
              c.explanation === b.choices[i].explanation &&
              c.phraseId === b.choices[i].phraseId,
          )) &&
        encounter.adaptation.checksum === questionChecksum(q) &&
        (encounter.adaptation.phraseTags !== "literal" ||
          q.choices.every((c) => c.phraseId === phraseInReply(c.text, b))) &&
        encounter.adaptation.level >= encounter.adaptation.rank &&
        encounter.adaptation.level <= encounter.adaptation.rank + 1 &&
        new Set(q.choices.map((c) => c.text.trim().toLowerCase())).size === 3 &&
        new Set(encounter.adaptation.assessments.map((a) => a.id)).size === 3 &&
        b.choices.every((c) =>
          encounter.adaptation!.assessments.some(
            (a) => a.id === c.id && a.grade === c.grade,
          ),
        )))
  );
}
export type DirectorResult = {
  trace: DirectorTrace;
  encounter: Encounter | null;
};
export const ResultSchema = z
  .strictObject({ trace: TraceSchema, encounter: EncounterSchema.nullable() })
  .refine((r) =>
    r.trace.status === "accepted"
      ? !!r.encounter &&
        validEncounter(r.encounter) &&
        r.trace.requestId === r.encounter.requestId &&
        r.trace.blueprintId === r.encounter.blueprintId
      : r.encounter === null,
  );
