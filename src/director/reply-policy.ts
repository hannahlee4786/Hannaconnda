import { PHRASE_BY_ID, type Question } from "../content/catalog.ts";

const words = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\b(i|we|you|they)'ll\b/g, "$1 will")
    .match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];
const references = new Set(["a", "an", "the", "this", "that"]);
const content = (s: string) =>
  words(s)
    .filter((w) => !references.has(w))
    .map((w) =>
      w === "attachment" ? "file" : w === "workbook" ? "spreadsheet" : w,
    )
    .join(" ");
export function minorReplyAllowed(
  original: string,
  edited: string,
  phraseId: string | null,
): boolean {
  if (edited === original) return true;
  if (
    !edited.trim() ||
    edited.length > 220 ||
    Math.abs(edited.length - original.length) > 24 ||
    /[<>]|https?:/i.test(edited)
  )
    return false;
  if (content(original) !== content(edited)) return false;
  const a = words(original),
    b = words(edited);
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < b.length; j++)
      next.push(
        Math.min(next[j] + 1, row[j + 1] + 1, row[j] + Number(a[i] !== b[j])),
      );
    row = next;
  }
  if (row[b.length] > 3) return false;
  const phrase = phraseId ? words(PHRASE_BY_ID[phraseId].text).join(" ") : null;
  return (
    !phrase ||
    !words(original).join(" ").includes(phrase) ||
    words(edited).join(" ").includes(phrase)
  );
}
export function applyMinorEdits(
  b: Question,
  edits: { id: string; text: string }[],
): Question["choices"] {
  return b.choices.map((c) => {
    const proposed = edits.filter((e) => e.id === c.id);
    return proposed.length === 1 &&
      minorReplyAllowed(c.text, proposed[0].text, c.phraseId)
      ? { ...c, text: proposed[0].text }
      : { ...c };
  }) as Question["choices"];
}
