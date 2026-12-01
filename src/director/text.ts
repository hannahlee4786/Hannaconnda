export function fingerprint(scene: string, cue = ""): string {
  // The required clue is fixed across transfer scenes; compare their new context.
  const context = cue ? scene.split(cue).join(" ") : scene;
  return [
    ...new Set(
      context
        .toLowerCase()
        .normalize("NFKC")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2),
    ),
  ]
    .sort()
    .join(" ");
}
export function similarScene(a: string, b: string): boolean {
  const x = new Set(a.split(" ")),
    y = new Set(b.split(" "));
  const both = [...x].filter((w) => y.has(w)).length;
  return both / Math.max(1, x.size + y.size - both) >= 0.72;
}

// Detect accidental edits to the exact reviewed snapshot on restore. This is
// an integrity checksum, not authentication for a player-editable browser save.
export function questionChecksum(q: {
  scene: string;
  cue: string;
  choices: {
    id: string;
    text: string;
    grade: number;
    phraseId: string | null;
    reaction: string;
    explanation: string;
  }[];
}): string {
  const text = JSON.stringify([
    q.scene,
    q.cue,
    q.choices.map((c) => [
      c.id,
      c.text,
      c.grade,
      c.phraseId,
      c.reaction,
      c.explanation,
    ]),
  ]);
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0");
}
