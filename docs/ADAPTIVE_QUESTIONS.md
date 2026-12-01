# Adaptive, scene-first questions

Current scene-first implementation.

AI generates the office scenario and factual cue. The authored corporate-lingo
replies, grades, phrase tags, reactions and explanations remain authoritative.
The earlier full-reply generation experiment has been replaced.

## How scenarios adapt

- Seniority determines the legal question pool and the office stakes.
- Rank sets the baseline challenge; repeated success requests a subtler transfer
  setting for that concept.
- Committed question and phrase history records correct, partial and incorrect
  answers. Misses get targeted revisits after a cooldown, including plain-language
  judgment questions and promotion reviews.
- Exploration favors lingo that has not been tested at the current rank.
- Each generation receives the rank, challenge level, target lingo and its status,
  recent results, specific missed distinction, and remaining untested lingo.
- Failed concepts get a different concrete context. Familiar concepts get a new
  application without changing the answer key. Presentation choices use the
  existing bounded history of what has and has not worked.

The current catalog has 167 questions and 38 phrase cards. The previous addition
of 30 authored challenges and six advanced phrase cards remains in place.

## Replies and small relevance tweaks

The default is zero reply edits. The model must fit the scene to the authored
choices. It may propose up to three small reference edits in the same response,
such as “the file” to “this attachment.” Code permits at most three token edits,
protects corporate idioms and content-word order, and rejects changes to actions,
negations, owners, promises, deadlines or responsibility. Unsafe suggestions are
ignored and the authored reply is retained.

The independent reviewer sees the final scene and ungraded replies, including any
accepted reference adjustment. The strongest reply must still match the authored
key and all required facts must remain. No model-generated grades or feedback are
used. Authored replies that appropriately use plain English remain valid.

## Cost and reliability

Personalization and coverage selection run locally and make no model calls.
Normal AI play uses one short generation call and one short review call. Reference
tweaks are included in the generation response, not requested separately. No full
reply sets, reactions or explanations are generated. Output is capped at 1,000
tokens per call. The existing one-repair ceiling remains at four calls total;
existing conservative reservations, daily limits and timeouts are unchanged.

If generation fails, the authored fallback remains available without scoring a
failed request. No live calls were made to test this scene-first revision.

## Saves and compatibility

The existing v9 reader and read-only v1–v8 migration remain. New encounters use
`replyPolicy: authored-minor`; restore checks enforce the same small-edit policy
and preserve authored feedback. Earlier accepted encounters remain frozen with
what the player actually saw. Reload a temporary demo to start with the new policy.

Question and phrase estimates, unseen coverage and presentation results persist.
Only an answer changes learning; generation, cancellation and reload do not.
The model weights do not change and there is no cross-player learning.

## Verification

See `outputs/scene-first-check.log` for format, lint, types, unit tests and build,
and `outputs/scene-first-browser.log` for the focused desktop/mobile flow.
Verification passed: 147 unit tests, 12 focused desktop/mobile checks, format, lint,
types and production build. Tests cover fixed lingo, safe edits, blocked semantic changes, learner context,
scoring, save/restore and older encounters. Earlier live/full-browser experiment
records describe the preceding implementation and do not establish live quality
for this revised protocol.

The approved local cap remains 48, with the same API key and ledger, the existing
96-call rolling-day limit and unchanged public limits.
