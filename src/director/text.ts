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
