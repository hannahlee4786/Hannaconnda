import { TeamSchema } from "../team/contracts.ts";
import {
  DirectorMemorySchema,
  EncounterSchema,
  PhraseObservationSchema,
  QuestionObservationSchema,
  PracticeEvidenceSchema,
  plain,
} from "../director/contracts.ts";
import { BoardPlanSchema } from "../core/priority-board.ts";
import { z } from "zod";
import { WorldSchema } from "../core/world.ts";
import {
  CONTENT_VERSION,
  PHRASE_BY_ID,
  QUESTION_BY_ID,
  PHRASES,
  QUESTIONS,
} from "../content/catalog.ts";

export const GradeSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);
export const SkillSchema = z.enum([
  "meaning",
  "timing",
  "audience",
  "accountability",
]);
export const EstimateSchema = z.strictObject({
  alpha: z.number().finite().min(1).max(100001),
  beta: z.number().finite().min(1).max(100001),
  observations: z.number().int().min(0).max(100000),
});
export const LearningSchema = z.strictObject({
  clock: z.number().int().min(0).max(1000000),
  phrases: z.array(PhraseObservationSchema).max(PHRASES.length * 4),
  questions: z
    .array(QuestionObservationSchema)
    .max(QUESTIONS.length)
    .optional(),
  recent: z
    .array(
      z.strictObject({
        eventId: z.string().min(1).max(250),
        choiceId: z.string().max(100).optional(),
        practice: PracticeEvidenceSchema.optional(),
        misconception: plain(400).optional(),
        questionId: z.string().refine((id) => !!QUESTION_BY_ID[id]),
        phraseId: z
          .string()
          .nullable()
          .refine((id) => id === null || !!PHRASE_BY_ID[id]),
        skill: SkillSchema,
        grade: GradeSchema,
        npc: z.enum(["dev", "robin", "mara", "jo"]),
      }),
    )
    .max(12),
  discovered: z
    .array(z.string().refine((id) => !!PHRASE_BY_ID[id]))
    .max(PHRASES.length),
  skills: z.strictObject({
    meaning: EstimateSchema,
    timing: EstimateSchema,
    audience: EstimateSchema,
    accountability: EstimateSchema,
  }),
});
const AnswerSchema = z
  .strictObject({ questionId: z.string(), choiceId: z.string() })
  .refine(
    (a) =>
      QUESTION_BY_ID[a.questionId]?.choices.some((c) => c.id === a.choiceId) ??
      false,
  );
const SessionSchema = z.strictObject({
  encounter: EncounterSchema.nullable(),
  id: z.string().min(1).max(100),
  kind: z.enum(["ordinary", "inbox", "meeting", "review"]),
  questionIds: z
    .array(z.string().refine((id) => !!QUESTION_BY_ID[id]))
    .min(1)
    .max(3),
  step: z.number().int().min(0).max(2),
  answers: z.array(AnswerSchema).max(3),
});
export const GameSchema = z.strictObject({
  team: TeamSchema,
  board: BoardPlanSchema.nullable(),
  director: DirectorMemorySchema,
  schemaVersion: z.literal(1),
  contentVersion: z.literal(CONTENT_VERSION),
  id: z.string().min(1).max(80),
  revision: z.number().int().nonnegative(),
  seed: z.string().min(1).max(80),
  world: WorldSchema,
  phase: z.enum([
    "office",
    "question",
    "feedback",
    "promoted",
    "fired",
    "planning",
    "plan-feedback",
  ]),
  rank: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
  ]),
  attempt: z.number().int().min(1),
  readiness: z.number().int().min(0).max(14),
  completed: z.number().int().min(0).max(7),
  warnings: z.union([z.literal(0), z.literal(1)]),
  active: SessionSchema.nullable(),
  result: z
    .enum(["continue", "review-ready", "retry", "promoted", "demoted", "fired"])
    .nullable(),
  outcomeGrade: GradeSchema.nullable(),
  reviewPoints: z.number().int().min(0).max(6).nullable(),
  seen: z
    .array(z.string().refine((id) => !!QUESTION_BY_ID[id]))
    .max(QUESTIONS.length),
  learning: LearningSchema,
  totals: z.strictObject({
    fits: z.number().int().nonnegative(),
    awkward: z.number().int().nonnegative(),
    misfires: z.number().int().nonnegative(),
    inboxes: z.number().int().nonnegative(),
  }),
});
export type GameState = z.infer<typeof GameSchema>;
export type Learning = z.infer<typeof LearningSchema>;
export type Session = NonNullable<GameState["active"]>;
export const SettingsSchema = z.strictObject({
  readable: z.boolean(),
  reducedMotion: z.boolean(),
});
export type Settings = z.infer<typeof SettingsSchema>;
export const SaveSchema = z.strictObject({
  schemaVersion: z.literal(9),
  contentVersion: z.literal(CONTENT_VERSION),
  savedAt: z.iso.datetime(),
  game: GameSchema.nullable(),
  settings: SettingsSchema,
});
export type Save = z.infer<typeof SaveSchema>;
