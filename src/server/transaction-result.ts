import { z } from "zod";
import { ResultSchema } from "../director/contracts.ts";
import { TeamResultSchema } from "../team/contracts.ts";
export const TransactionResultSchema = z.union([
  ResultSchema,
  TeamResultSchema,
]);
export type TransactionResult = z.infer<typeof TransactionResultSchema>;
export function retryDelay(result: TransactionResult) {
  return "trace" in result
    ? result.trace.codes.includes("rate_limited")
      ? (result.trace.retryAfterMs ?? 60000)
      : 0
    : result.error === "rate_limited"
      ? 60000
      : 0;
}
