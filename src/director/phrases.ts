import { PHRASE_BY_ID, type Question } from "../content/catalog.ts";

const normalize = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^\p{L}\p{N}']+/gu, " ")
    .trim();

// Conservative literal-use tagging. The tested concept is tracked separately
// from whether a rewritten reply actually contains a phrase from its blueprint.
export function phraseInReply(
  text: string,
  blueprint: Question,
): string | null {
  const words = ` ${normalize(text)} `;
  return (
    [...new Set(blueprint.choices.map((c) => c.phraseId))].find(
      (id) => id && words.includes(` ${normalize(PHRASE_BY_ID[id].text)} `),
    ) ?? null
  );
}
