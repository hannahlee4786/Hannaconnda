# Ten-person team plan

This is the original contributor plan. Current code locations, shipped features and remaining work are summarized in [implementation status](IMPLEMENTATION_STATUS.md) and [development instructions](DEVELOPMENT.md).

Each role below is a workstream that one contributor can claim. Names are deliberately unassigned. Split by owned systems and files, then integrate through shared contracts. A teammate can give their packet and the linked canonical docs to any capable AI without needing this chat.

Every role has an M1 contribution and an M2/M3 completion scope. Roles aren't ten isolated projects: each person helps integrate the first promotion before expanding their subsystem. Effort varies; after M1, pair available contributors with the director, content review and QA work.

## 1. Claim board and boundaries

| Slot | Workstream / packet | Owns proposed paths | Collaborates with | Primary boundary |
| --- | --- | --- | --- | --- |
| W01 | [Platform, contracts and provider](workstreams/W01-platform.md) | Root app/config, `src/contracts/`, `src/server/provider/`, `src/server/budget/`, API transport | W02/W05/W06 for schema semantics; W10 for CI | Doesn't design scoring or generation prompts. |
| W02 | [Career engine](workstreams/W02-career.md) | `src/core/`, rule tests | W03/W04/W07/W08; W05 balance | Sole owner of career transitions. |
| W03 | [Dialogue and feedback](workstreams/W03-dialogue.md) | `src/ui/dialogue/`, interaction tests | W02/W05/W07/W09 | Emits reply actions; never recalculates a grade. |
| W04 | [Office shell and career scenes](workstreams/W04-office.md) | `src/ui/office/`, `src/app/page.tsx`, `src/app/play/`, title/credits/settings shell | W02/W03/W06/W08/W09 | Composes systems; doesn't duplicate their state. |
| W05 | [Narrative and content](workstreams/W05-content.md) | `src/content/`, content validation, narrative copy | Every game owner; W06 prompt constraints | Sole owner of authored answer keys and NPC canon. |
| W06 | [Adaptive director](workstreams/W06-director.md) | `src/director/`, `src/server/director/`, prompt versions, policy tests | W01/W02/W05/W08/W10 | Chooses/generates/reviews encounters, never career outcomes. |
| W07 | [Mini-games](workstreams/W07-minigames.md) | `src/ui/minigames/`, mini-game controller tests | W02/W03/W05/W08/W09 | Runs packet presentation; core normalizes and commits. |
| W08 | [Save, phrasebook and recap data](workstreams/W08-save-journal.md) | `src/persistence/`, `src/ui/journal/`, save tests | W02/W03/W04/W06/W07 | Owns durable envelope, not career state mutations. |
| W09 | [Pixel art, audio and visual system](workstreams/W09-art-audio.md) | `public/art/`, `public/audio/`, `assets/source/`, `src/ui/theme/`, asset manifest, credits entries | All screen owners | Sets tokens/assets; screen owners implement screens. |
| W10 | [Integration, QA and competition demo](workstreams/W10-qa-release.md) | `tests/e2e/`, `docs/verification/`, release/demo docs, CI test integration | All; pair with W01 for workflows | Reviews evidence; doesn't become everyone's sole tester. |

Each contributor claims a slot in a PR or agreed team board. Don't infer ownership from this table being present. If fewer than ten people participate, combine W03/W04 and W09 with a UI owner before combining W01/W06 or overloading the content owner. With extra availability, assign second reviewers and more content packets, not new architecture.

## 2. Working agreement

1. Read PRD, Contracts, Game Design and your packet. Check the actual branch before writing code; planning paths may already have implementations by then.
2. Branch from current `main` as `feat/wNN-short-topic`. Claim the paths you're changing. Keep root config, shared schemas and content keys under their owners' review.
3. W01 merges contracts and fixtures first. Consumers may build against those fixtures without a provider key. Record fixture-backed work honestly.
4. Raise a contract change before coding both sides independently. Include the request/response or state example and the affected consumers. W01 plus the semantic owner reviews it.
5. Make the smallest working M1 path. Supply tests and a screenshot or short behavioral recording for UI. Merge thin functional slices frequently; avoid an enormous end-of-project merge.
6. A feature PR names FR/AC IDs, lists checks actually run, states fixture versus live evidence, and notes remaining integration work. A passing mock doesn't mean the model integration is finished.
7. Use anonymized fictional content only. Keys stay in local environment files. Don't paste private team discussions or player information into public docs or test fixtures.

The PRD is authoritative for scope. Contracts is authoritative for cross-team interfaces. Game Design is authoritative for balance. A change that alters two authorities must update both in one reviewed PR. No role may quietly “fix” a mismatch by changing a threshold inside its own component.

## 3. Dependency and merge plan

```mermaid
flowchart TD
  A[W01 contracts + W02 core + W05 fixtures] --> B[W03 dialogue and W04 office]
  A --> C[W06 director]
  A --> D[W07 Inbox]
  A --> E[W08 saves]
  F[W09 art tokens/assets] --> B
  F --> D
  B --> M1[Integrated first promotion]
  C --> M1
  D --> M1
  E --> M1
  M1 --> M2[All ranks, Meeting Rescue, endings]
  M2 --> M3[W10 release gate with all owners]
```

W10 starts test cases and integration tracking at M0; the diagram doesn't mean QA waits until the end. W09 can draft the style sheet immediately, then freeze dimensions with UI owners.

### Gate 0: contract handshake

W01/W02/W05/W06 agree to types, action semantics, rank table, content constraints, mode labels and API errors. W07/W08 review partial-session fields. Produce shared reference fixtures and a tiny runnable app. Test one real provider generation/review transaction; record rulebook/self-improvement interpretation. No full feature expansion before these unknowns have owners and evidence.

### Gate 1: first promotion

Merge order: W01 skeleton/contracts → W02 reducer + W05 junior data → W03/W04 ordinary loop → W08 save → W07 Inbox → W06 live encounter → W09 final slice art → W10 integrated smoke. Some development is parallel; integration follows dependencies. The result must be playable by someone outside the code authors.

### Gate 2: full career

W02 enables the remaining rank table. W05 expands content pools and arcs. W07 adds Meeting Rescue. W04/W09 add result scenes and three room tiers. W08 completes phrasebook/recap. W06 completes adaptation memory and evaluation. Keep the M1 path passing after each merge.

### Gate 3: release

Freeze shared schema and catalog version. All owners fix their failures. W10 runs clean-clone, full-career, failure, accessibility, provider and demo checks. Record results against one commit. A regression blocks release until repaired or openly removed from agreed scope. Don't hide a broken live feature behind an authored fixture.

## 4. Collaboration handoffs that must happen

| Producer → consumer | Concrete handoff | Latest point |
| --- | --- | --- |
| W02 → UI and saves | Reducer, error codes, fresh/feedback/outcome fixtures | Before UI commits career state. |
| W05 → W03/W06/W07/W08 | Immutable phrase/NPC/blueprint/packet catalog with reviewed keys | Before content appears in integrated gameplay. |
| W06 → W04 | Pure `planOffers`, loading/unavailable state and trace fixtures | Before office cards call live API. |
| W01 → W06 | Provider adapter, timeouts, spend reservation, structured result/error examples | Before real generation. |
| W07 → W02/W08 | Packet branch/substep progress and one-commit demonstration | Before mini-game merge. |
| W08 → all screen owners | Save trigger and recovery notice behavior | Before calling a screen reload-safe. |
| W09 → UI owners | Dimensions, tokens, asset manifest and fallbacks | Before final styling/assets. |
| Each owner → W10 | Tests, actual evidence, limitations and reproductions | At every milestone, not only release. |

## 5. Definition of done for a packet

The feature is reachable through the integrated app, follows shared contracts, handles its listed failures, passes focused checks, and has a clear handoff. UI work includes rendered and keyboard evidence. Provider work includes actual provider evidence in addition to mocks. Content work includes a second review. State “not run” when a check wasn't possible.

A handoff contains changed files, requirement IDs, commands/results, screenshots or example data, dependencies now unblocked, known limitations and the next concrete action. Don't hand the next person a branch containing only a description of what should eventually work.
