import { z } from "zod";
export const AgentId = z.enum(["pip", "ada", "ren"]);
export const Lesson = z.enum([
  "clarify",
  "verify",
  "dependencies",
  "capacity",
  "escalate",
  "handoff",
]);
export type LessonId = z.infer<typeof Lesson>;
export const Attribute = z.enum([
  "efficiency",
  "accuracy",
  "research",
  "delivery",
  "communication",
]);
export type AttributeId = z.infer<typeof Attribute>;
export const AttributesSchema = z.strictObject({
  efficiency: z.number().int().min(0).max(3),
  accuracy: z.number().int().min(0).max(3),
  research: z.number().int().min(0).max(3),
  delivery: z.number().int().min(0).max(3),
  communication: z.number().int().min(0).max(3),
});
export type Attributes = z.infer<typeof AttributesSchema>;
export const TrainingSchema = z.strictObject({
  earned: z.number().int().min(0).max(1000000),
  spent: AttributesSchema,
  lastReward: z.string().max(250).optional(),
});
export const Operation = z.strictObject({
  kind: z.enum([
    "clarify",
    "plan",
    "handoff",
    "read",
    "ask",
    "work",
    "report",
    "escalate",
    "submit",
  ]),
  job: z.enum(["a", "b", "c", "d"]),
  fact: z.string().max(40),
});
export const ProgramSchema = z.strictObject({
  actions: z.array(Operation).min(1).max(24),
});
export type Program = z.infer<typeof ProgramSchema>;
export const BriefSchema = z.strictObject({
  owners: z.array(AgentId).length(4),
  order: z
    .array(z.enum(["a", "b", "c", "d"]))
    .length(4)
    .refine((v) => new Set(v).size === 4),
  autonomy: z.enum(["check-in", "independent"]),
  priority: z.enum(["delivery", "research"]),
  review: z
    .array(z.enum(["a", "b", "c", "d"]))
    .max(2)
    .refine((v) => new Set(v).size === v.length),
});
export type Brief = z.infer<typeof BriefSchema>;
export const CheckSchema = z.strictObject({
  id: z.string().max(60),
  label: z.string().max(120),
  met: z.boolean(),
});
export const RunSchema = z.strictObject({
  attributes: AttributesSchema.optional(),
  training: z.array(Lesson).max(6).optional(),
  workflow: z.literal(true).optional(),
  taskId: z.string().max(80),
  program: ProgramSchema,
  checks: z.array(CheckSchema).max(32),
  receipts: z.array(z.string().max(180)).max(20),
  score: z.number().int().min(0).max(32),
  total: z.number().int().min(1).max(32),
});
export type Run = z.infer<typeof RunSchema>;
const EvidenceSource = z.enum(["live", "authored", "fixture"]);
export const EvaluationSchema = z.strictObject({
  id: z.string().uuid(),
  source: EvidenceSource,
  parent: z.number().int().min(0).max(10000),
  version: z.number().int().min(1).max(10000),
  lesson: Lesson,
  evidenceId: z.string().max(120),
  accepted: z.boolean(),
  reason: z.string().max(180),
  cases: z
    .array(
      z.strictObject({
        id: z.string().max(80),
        split: z.enum(["development", "transfer", "regression"]),
        before: z.number().int().min(0).max(32),
        after: z.number().int().min(0).max(32),
        total: z.number().int().min(1).max(32),
      }),
    )
    .length(3),
});
export type Evaluation = z.infer<typeof EvaluationSchema>;
export const TeamResultSchema = z.strictObject({
  type: z.literal("team"),
  requestId: z.string().uuid(),
  taskId: z.string().max(80),
  source: EvidenceSource,
  run: RunSchema.nullable(),
  evaluation: EvaluationSchema.nullable(),
  error: z
    .enum([
      "unavailable",
      "budget",
      "invalid_action",
      "provider_error",
      "invalid_response",
      "rate_limited",
      "timeout",
    ])
    .nullable(),
  calls: z.number().int().min(0).max(4),
  model: z.string().max(100),
});
export type TeamResult = z.infer<typeof TeamResultSchema>;
export const TeamSchema = z.strictObject({
  training: TrainingSchema.optional(),
  memories: z
    .array(
      z.strictObject({
        lesson: Lesson,
        evidenceId: z.string().max(120),
        taskId: z.string().max(80),
        observedSource: EvidenceSource,
        failures: z.array(z.string().max(60)).min(1).max(6),
        evaluationId: z.string().uuid(),
        version: z.number().int().min(1).max(10000),
      }),
    )
    .max(6),
  version: z.number().int().min(0).max(10000),
  lessons: z
    .array(Lesson)
    .max(6)
    .refine((v) => new Set(v).size === v.length),
  previous: z.array(Lesson).max(6),
  active: z
    .strictObject({
      id: z.string().max(120),
      taskId: z.string().max(80),
      rank: z.number().int().min(1).max(7),
      brief: BriefSchema,
      run: RunSchema.nullable(),
      runVersion: z.number().int().min(0).max(10000).nullable(),
      source: EvidenceSource.nullable(),
      candidate: Lesson.nullable(),
      evaluation: EvaluationSchema.nullable(),
      requestId: z.string().uuid().nullable(),
      attributes: AttributesSchema.optional(),
    })
    .nullable(),
  history: z
    .array(
      z.strictObject({
        id: z.string().max(120),
        taskId: z.string().max(80),
        source: EvidenceSource,
        score: z.number().int().min(0).max(32),
        total: z.number().int().min(1).max(32),
        version: z.number().int().min(0).max(10000),
        repaired: z.boolean(),
        attributes: AttributesSchema.optional(),
        performance: z
          .array(
            z.strictObject({
              id: Attribute,
              passed: z.number().int().min(0).max(32),
              total: z.number().int().min(0).max(32),
            }),
          )
          .max(5)
          .optional(),
        skills: z
          .array(
            z.strictObject({
              lesson: Lesson,
              passed: z.number().int().min(0),
              total: z.number().int().min(1),
            }),
          )
          .max(6)
          .optional(),
      }),
    )
    .max(8),
  evaluations: z.array(EvaluationSchema).max(4),
  finished: z.number().int().min(0).max(100000),
});
export type Team = z.infer<typeof TeamSchema>;
export function initialTeam(): Team {
  return {
    memories: [],
    version: 0,
    lessons: [],
    previous: [],
    active: null,
    history: [],
    evaluations: [],
    finished: 0,
  };
}
