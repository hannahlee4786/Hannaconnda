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
        max_output_tokens: 1500,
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
