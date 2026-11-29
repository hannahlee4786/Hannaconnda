import { fingerprint } from "./text.ts";
import { INCUMBENT, CANDIDATE } from "./strategy.ts";
import { z } from "zod";
import {
  CONTENT_VERSION,
  PHRASE_BY_ID,
  QUESTION_BY_ID,
} from "../content/catalog.ts";

export const STRATEGY_VERSION = "office-context-v1";
export const CodeSchema = z.enum([
  "bad_schema",
  "answer_leak",
  "missing_cue",
  "contradiction",
  "ambiguous_best",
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
const ChoiceSchema = z.strictObject({
  id: plain(100),
  text: plain(600),
  grade: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  phraseId: z.string().nullable(),
  reaction: plain(300),
  explanation: plain(1000),
});
export const EncounterSchema = z.strictObject({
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
export function validEncounter(encounter: Encounter): boolean {
  const b = QUESTION_BY_ID[encounter.blueprintId],
    q = encounter.question;
  return (
    !!b &&
    q.id === b.id &&
    q.npc === b.npc &&
    q.topic === b.topic &&
    q.cue === b.cue &&
    q.skill === b.skill &&
    q.scene.includes(b.cue) &&
    encounter.fingerprint.length >= 60 &&
    encounter.fingerprint === fingerprint(q.scene, q.cue) &&
    q.choices.every((c, i) =>
      Object.entries(b.choices[i]).every(
        ([key, value]) => c[key as keyof typeof c] === value,
      ),
    )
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
