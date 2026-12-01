import { q, type Phrase } from "./junior.ts";

export const ADVANCED_PHRASES: Phrase[] = [
  {
    id: "opportunity_cost",
    text: "Opportunity cost",
    meaning:
      "The value of the best alternative you give up when choosing how to use limited resources.",
    fit: "Name which useful work a proposed allocation displaces before committing the time.",
    misuse:
      "Treating a shared resource as if both alternatives can receive its full capacity.",
  },
  {
    id: "critical_path",
    text: "Critical path",
    meaning:
      "The dependent sequence of work that determines the earliest finish date.",
    fit: "Protect a prerequisite whose delay would delay the final delivery.",
    misuse:
      "Calling the most visible task critical when it does not determine completion.",
  },
  {
    id: "disagree_commit",
    text: "Disagree and commit",
    meaning:
      "After a legitimate decision, support the agreed plan despite your earlier objection.",
    fit: "Execute the approved choice and monitor its agreed measures after a fair review.",
    misuse:
      "Treating commitment as permission to hide new risks or quietly run a different plan.",
  },
  {
    id: "guardrails",
    text: "Guardrails",
    meaning:
      "Explicit operating limits that bound what a team is allowed to do.",
    fit: "Continue or pause expansion according to the limits agreed before launch.",
    misuse:
      "Treating a good headline result as permission to exceed a separate operating limit.",
  },
  {
    id: "decision_rights",
    text: "Decision rights",
    meaning:
      "An explicit allocation of who can decide, who advises and who carries out the decision.",
    fit: "Give the decision owner evidence and a recommendation before communicating approval.",
    misuse:
      "Treating consultation or a recommendation as authority to make the final commitment.",
  },
  {
    id: "optionality",
    text: "Preserve optionality",
    meaning:
      "Keep useful future choices available without making an unnecessary irreversible commitment.",
    fit: "Take a reversible step while waiting for evidence that determines a larger commitment.",
    misuse:
      "Calling a binding resource reservation flexible, or delaying until a useful option expires.",
  },
];

export const ADVANCED_QUESTIONS = [
  q(
    "eng_challenge_ordinary_opportunity_cost",
    "robin",
    "What does the afternoon buy?",
    "You own the two hours left before four. Jo's export fix and Dev's optional chart each take two hours. The export is needed for today's shipments; the chart can be finished tomorrow.",
    "Only one job fits before four, and the export fix is needed for today's shipment.",
    "meaning",
    [
      "The chart's opportunity cost is missing the export deadline. I'll fix the export and schedule the chart tomorrow.",
      "I'll flag that the chart displaces the export fix and ask both owners to coordinate the priority.",
      "I'll split today's slot across both jobs so each stakeholder sees progress before we reassess tomorrow.",
    ],
    ["opportunity_cost", "opportunity_cost", "opportunity_cost"],
    [
      "That keeps today's shipment moving.",
      "You own the slot. Which job will you do?",
      "An unfinished export still holds the shipment.",
    ],
    [
      "You identify the foregone alternative and allocate the scarce slot to the job with today's deadline.",
      "You identify the tradeoff but leave the decision unowned despite controlling the available slot.",
      "Splitting the slot leaves both two-hour jobs incomplete and misses the export's stated deadline.",
    ],
  ),
  q(
    "r3_challenge_ordinary_critical_path",
    "jo",
    "The task that sets the date",
    "Security approval takes a day and provisioning takes two more after approval. Monday's release needs both. The slide polish can run independently. Today one reviewer can handle approval or slides.",
    "Delaying approval delays provisioning and the release; slide polish does not gate release.",
    "timing",
    [
      "Approval is on the critical path. I'll use today's reviewer there and schedule slide polish separately.",
      "I'll ask for a progress update on approval and keep both jobs visible in the release plan.",
      "I'll clear the short slide review today and recover the critical path by starting provisioning alongside approval.",
    ],
    ["critical_path", "critical_path", "critical_path"],
    [
      "That protects the sequence we actually need.",
      "Who gets the reviewer today?",
      "Provisioning still has to wait for approval.",
    ],
    [
      "You allocate the scarce reviewer to the prerequisite that determines the earliest completion date.",
      "Tracking the dependency is useful, but leaves today's scarce reviewer unallocated.",
      "Parallelizing work cannot recover time when the stated dependency forbids provisioning before approval.",
    ],
  ),
  q(
    "r4_challenge_ordinary_disagree_commit",
    "dev",
    "After the pilot decision",
    "You preferred fifty users. After a full risk review, steering approved ten with a completion check next Friday. There is no new evidence, and your team can begin either version today.",
    "The ten-user pilot is the authorized plan; expansion requires a later steering decision.",
    "accountability",
    [
      "I'll disagree and commit: run the ten-user pilot and bring its completion evidence to Friday's review.",
      "I'll ask the leads to revisit the user count before I confirm which pilot my team will run.",
      "I'll commit to the pilot goal and use fifty users within my team so Friday's evidence is more useful.",
    ],
    ["disagree_commit", "disagree_commit", "disagree_commit"],
    [
      "We can learn from the plan we actually approved.",
      "What changed since the decision?",
      "The goal didn't authorize a different pilot.",
    ],
    [
      "You support the legitimate decision while retaining an agreed opportunity to evaluate it.",
      "Reopening a settled choice without new evidence delays commitment instead of executing the approved plan.",
      "Supporting the broad goal does not authorize quietly replacing the approved scope.",
    ],
  ),
  q(
    "r5_challenge_ordinary_guardrails",
    "mara",
    "Growth inside the agreement",
    "A pilot exceeded its growth target. Support is handling twelve tickets a day. The approved guardrails stop new enrollment above ten, keep current users supported and require a sponsor review.",
    "There is no outage, but the enrollment limit has been crossed and the sponsor review has not happened.",
    "meaning",
    [
      "Pause enrollment under the guardrails, keep current users supported, and bring a mitigation plan to the sponsor.",
      "Pause enrollment and keep support running while the team monitors whether ticket volume settles.",
      "Maintain enrollment under the growth target and ask the sponsor to revisit the guardrails at the next routine review.",
    ],
    ["guardrails", "guardrails", "guardrails"],
    [
      "Keep the users covered and bring me the plan.",
      "Who is arranging the required review?",
      "Growth doesn't waive the operating limit.",
    ],
    [
      "You apply the breached limit, preserve current service and initiate the required decision process.",
      "You apply the immediate limit but omit the sponsor review explicitly required by the agreement.",
      "A strong growth result and no outage do not waive the separate support-volume guardrail.",
    ],
  ),
  q(
    "r6_challenge_ordinary_decision_rights",
    "robin",
    "Who can promise the date?",
    "Both division leads recommend Tuesday. The decision rights give Mara final approval after the combined capacity assessment. It is ready on your desk, but Mara hasn't received it. The partner wants an answer before her afternoon review.",
    "The leads advise, Mara approves, and the partner announcement follows approval.",
    "audience",
    [
      "Send Mara the assessment for this afternoon's decision and tell the partner Tuesday is still a recommendation.",
      "Ask Mara to confirm the recommendation and tell the partner we'll respond once leadership is aligned.",
      "Treat the leads' agreement as delegated approval and announce Tuesday subject to Mara's afternoon review.",
    ],
    ["decision_rights", "decision_rights", "decision_rights"],
    [
      "That gives the decision to the person who owns it.",
      "Does Mara have the assessment she needs?",
      "Two recommendations still aren't that approval.",
    ],
    [
      "You supply the decision's evidence and distinguish the recommendation from approval in the external update.",
      "You seek the right owner's answer, but leave delivery of the ready prerequisite assessment unspecified.",
      "Agreement among advisers does not transfer final authority, and conditional wording still announces an unapproved date.",
    ],
  ),
  q(
    "r7_challenge_ordinary_optionality",
    "mara",
    "A useful reversible step",
    "A prospective partner will accept a nonbinding expression of interest until noon. A pilot reservation instead locks four weeks of your repair team's capacity. The capacity review is Friday, and no pilot date is approved.",
    "The letter uses no capacity or exclusivity; a provisional pilot reservation still locks the repair team.",
    "timing",
    [
      "Preserve optionality with the nonbinding letter before noon and decide on the pilot after Friday's capacity review.",
      "Wait for Friday's capacity review before responding, so every partner conversation starts from an approved plan.",
      "Preserve optionality by reserving a provisional pilot slot now and reviewing the resource commitment on Friday.",
    ],
    ["optionality", "optionality", "optionality"],
    [
      "Keep the conversation open without spending the team.",
      "Will that option still exist on Friday?",
      "Provisional doesn't release those four weeks.",
    ],
    [
      "You retain a useful reversible option before it expires while keeping the irreversible resource decision dependent on evidence.",
      "Waiting avoids an unsupported commitment but unnecessarily lets the available nonbinding option expire.",
      "A provisional label does not undo a binding capacity reservation, so the proposed step reduces optionality.",
    ],
  ),
];

export function advancedPool(rank: number) {
  return ADVANCED_QUESTIONS.filter((q) =>
    q.id.startsWith(rank === 2 ? "eng_" : `r${rank}_`),
  );
}
