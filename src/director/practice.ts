import type { GameState, Learning } from "../contracts/first-promotion.ts";
import { CHAPTERS, type Question, type Choice } from "../content/catalog.ts";
import type { PlayableRank } from "../content/ranks.ts";

export function stableHash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
// This is a reviewed blueprint's tested phrase, including a plain-language best reply.
export function focusPhrase(q: Question): string | null {
  return (
    q.choices.find((c) => c.grade === 2)?.phraseId ??
    [...q.choices]
      .sort((a, b) => a.id.localeCompare(b.id))
      .find((c) => c.phraseId)?.phraseId ??
    null
  );
}
export function practicePriority(learning: Learning, q: Question): number {
  const id = focusPhrase(q),
    rows = learning.phrases.filter((p) => p.phraseId === id);
  const exact = rows.find((p) => p.skill === q.skill),
    row = exact ?? rows.sort((a, b) => b.last - a.last)[0];
  // Let unseen phrases beat a recent success until its review is due.
  // A missed or overdue phrase still scores above this exploration baseline.
  if (!row) return 5.5;
  const age = learning.clock - Math.max(...rows.map((p) => p.last));
  if (age < 3) return -100 + age; // At least two intervening graded items, when the catalog permits.
  const weakness = row.beta / (row.alpha + row.beta);
  return (
    1 +
    weakness * 7 +
    2 / Math.sqrt(row.observations) +
    (learning.clock >= row.due ? 2 : 0) -
    Math.min(row.streak, 4) * 0.4
  );
}
export function practiceOffers(game: GameState): Question[] {
  const pool = [...CHAPTERS[Math.min(game.rank, 7) as PlayableRank].ordinary];
  if (!game.learning.phrases.length) {
    const weakest = Object.entries(game.learning.skills).sort(
      ([a, x], [b, y]) =>
        x.alpha / (x.alpha + x.beta) - y.alpha / (y.alpha + y.beta) ||
        a.localeCompare(b),
    )[0][0];
    return pool
      .sort(
        (a, b) =>
          Number(game.seen.includes(a.id)) - Number(game.seen.includes(b.id)) ||
          Number(b.skill === weakest) - Number(a.skill === weakest) ||
          stableHash(`${game.seed}:${game.attempt}:${game.completed}:${a.id}`) -
            stableHash(
              `${game.seed}:${game.attempt}:${game.completed}:${b.id}`,
            ),
      )
      .slice(0, 2);
  }
  const key = `${game.seed}:${game.attempt}:${game.completed}:${game.learning.clock}`;
  const exploration = stableHash(key + ":explore") % 4 === 0;
  const cooling = pool.filter((q) => practicePriority(game.learning, q) > -90);
  const eligible = cooling.length ? cooling : pool;
  const ordered = eligible.sort((a, b) => {
    // Unseen-first is retained for a new profile; weakness wins once observations exist.
    const score = (q: Question) =>
      game.learning.phrases.length
        ? practicePriority(game.learning, q)
        : -Number(game.seen.includes(q.id));
    return (
      (exploration
        ? Number(game.seen.includes(a.id)) - Number(game.seen.includes(b.id))
        : score(b) - score(a)) ||
      stableHash(key + a.id) - stableHash(key + b.id)
    );
  });
  // Both cards must match the visiting coworker; choose that coworker from the winning target.
  const first = ordered[0];
  const second =
    ordered.find((q) => q.id !== first.id && q.npc === first.npc) ?? ordered[1];
  return second ? [first, second] : [first];
}
export function observeReply(
  learning: Learning,
  q: Question,
  choice: Choice,
  eventId?: string,
) {
  learning.clock++;
  const target = focusPhrase(q);
  // Assess the target concept, and a selected different idiom only when it was actually used.
  const ids = [
    ...new Set(
      [target, choice.phraseId].filter((id): id is string => id !== null),
    ),
  ];
  for (const phraseId of ids) {
    let row = learning.phrases.find(
      (p) => p.phraseId === phraseId && p.skill === q.skill,
    );
    if (!row) {
      row = {
        phraseId,
        skill: q.skill,
        alpha: 1,
        beta: 1,
        observations: 0,
        last: 0,
        due: 0,
        streak: 0,
      };
      learning.phrases.push(row);
    }
    row.alpha += choice.grade / 2;
    row.beta += 1 - choice.grade / 2;
    row.observations++;
    row.streak = choice.grade === 2 ? row.streak + 1 : 0;
    row.last = learning.clock;
    row.due =
      learning.clock +
      (choice.grade === 2 ? Math.min(20, 4 + row.streak * 3) : 3);
  }
  learning.recent = [
    ...learning.recent,
    {
      eventId: eventId ?? `${q.id}:${learning.clock}`,
      questionId: q.id,
      phraseId: target,
      skill: q.skill,
      grade: choice.grade,
      npc: q.npc,
    },
  ].slice(-12);
}
