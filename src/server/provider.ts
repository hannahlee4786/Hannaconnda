import type { DirectorProvider } from "./director.ts";
export type ProviderConfig = { key: string; model: string };
export async function limitedText(
  response: Response,
  max = 64000,
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw Error("provider_error");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) throw Error("provider_error");
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  const joined = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.length;
  }
  return new TextDecoder().decode(joined);
}
export function openAIProvider(
  config: ProviderConfig,
  transport: typeof fetch = fetch,
): DirectorProvider {
  return {
    name: "openai",
    model: config.model,
    async call(input) {
      const body = JSON.stringify({
        model: config.model,
        store: false,
        instructions: input.instructions,
        input: JSON.stringify(input.data),
        max_output_tokens: Math.min(input.maxOutputTokens ?? 1500, 4000),
        text: {
          format: {
            type: "json_schema",
            name: input.kind,
            strict: true,
            schema: input.schema,
          },
        },
      });
      // UTF-8 bytes provide a conservative token ceiling, with room for message framing.
      if (new TextEncoder().encode(body).length > 22000) throw Error("budget");
      const response = await transport("https://api.openai.com/v1/responses", {
        method: "POST",
        signal: input.signal,
        headers: {
          Authorization: `Bearer ${config.key}`,
          "Content-Type": "application/json",
        },
        body,
      });
      if (!response.ok) {
        await response.body?.cancel();
        throw Error(
          response.status === 429 ? "rate_limited" : "provider_error",
        );
      }
      const result = JSON.parse(await limitedText(response));
      if (result.status !== "completed" || !Array.isArray(result.output))
        throw Error("provider_error");
      const parts = result.output
        .filter((v: { type: string }) => v.type === "message")
        .flatMap((m: { content: unknown[] }) => m.content ?? []);
      if (parts.some((v: { type: string }) => v.type === "refusal"))
        throw Error("provider_error");
      const output = parts
        .filter((v: { type: string }) => v.type === "output_text")
        .map((v: { text: string }) => v.text)
        .join("");
      return {
        value: JSON.parse(output),
        inputTokens: result.usage?.input_tokens,
        outputTokens: result.usage?.output_tokens,
      };
    },
  };
}

// Free-plan routing has no fallback. Account billing remains controlled by Groq.
export function groqProvider(
  config: ProviderConfig & { freePlanConfirmed: boolean },
  transport: typeof fetch = fetch,
): DirectorProvider {
  return {
    name: "groq",
    model: config.model,
    async call(input) {
      if (!config.freePlanConfirmed || config.model !== "openai/gpt-oss-120b")
        throw Error("unavailable");
      const body = JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: input.instructions },
          { role: "user", content: JSON.stringify(input.data) },
        ],
        reasoning_effort: "low",
        include_reasoning: false,
        max_completion_tokens: Math.min(input.maxOutputTokens ?? 1500, 4000),
        stream: false,
        response_format: {
          type: "json_schema",
          json_schema: { name: input.kind, strict: true, schema: input.schema },
        },
      });
      if (new TextEncoder().encode(body).length > 22000) throw Error("budget");
      const response = await transport(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          signal: input.signal,
          headers: {
            Authorization: `Bearer ${config.key}`,
            "Content-Type": "application/json",
          },
          body,
        },
      );
      if (!response.ok) {
        let providerCode: string | null = null;
        if (response.status === 400 || response.status === 403) {
          try {
            const problem = JSON.parse(await limitedText(response, 16000));
            providerCode =
              typeof problem.error?.code === "string"
                ? problem.error.code
                : null;
          } catch {
            /* Never retain raw provider errors or failed-generation reasoning. */
          }
        } else await response.body?.cancel();
        if (response.status === 429) {
          const retry = response.headers.get("retry-after");
          const seconds = retry ? Number(retry) : NaN;
          const millis = Number.isFinite(seconds)
            ? seconds * 1000
            : retry
              ? Date.parse(retry) - Date.now()
              : 60000;
          throw new ProviderRateLimitError(
            Number.isFinite(millis) ? millis : 60000,
          );
        }
        if (response.status === 400 && providerCode === "json_validate_failed")
          throw new ProviderSchemaError();
        throw new ProviderRequestError(response.status, providerCode);
      }
      const result = JSON.parse(await limitedText(response));
      const choice = result.choices?.[0];
      if (
        result.model !== config.model ||
        result.choices?.length !== 1 ||
        choice?.finish_reason !== "stop" ||
        choice.message?.refusal ||
        choice.message?.tool_calls ||
        typeof choice.message?.content !== "string"
      )
        throw Error("provider_error");
      return {
        value: JSON.parse(choice.message.content),
        inputTokens: result.usage?.prompt_tokens,
        outputTokens: result.usage?.completion_tokens,
      };
    },
  };
}

import {
  ProviderRateLimitError,
  ProviderRequestError,
  ProviderSchemaError,
} from "./provider-error.ts";
import type { DirectorConfig } from "./budget.ts";
export function configuredProvider(config: DirectorConfig): DirectorProvider {
  if (config.provider === "groq" && config.billingMode === "free")
    return groqProvider({ ...config, freePlanConfirmed: true });
  if (config.provider === "openai" && config.billingMode === "paid")
    return openAIProvider(config);
  throw Error("unavailable");
}
