import { q, type Question } from "./junior.ts";

// Band 1 revisits familiar language; band 2 adds audience and delivery constraints.
export const ENGINEER_ORDINARY: Question[] = [
  q(
    "eng_scope",
    "mara",
    "The tiny favor with a launch date",
    "Mara asks you to squeeze an export button into Friday's release. Dev has already named it Exportapalooza.",
    "The release is full. Mara can move the dashboard polish, but the security check must stay.",
    "accountability",
    [
      "I can take it on if we move the dashboard polish. The security check stays on Friday.",
      "I'll flag the bandwidth issue and see how far I get.",
      "I'll step up to the plate. We can skip security to fit it in.",
    ],
    ["bandwidth", "bandwidth", "plate"],
    [
      "Move the polish. Give me the export and the security check.",
      "I still need to know what we're shipping.",
      "Security isn't the optional part of this conversation.",
    ],
    [
      "You offer an authorized tradeoff and protect the required check.",
      "You name the limit without making the release decision Mara needs.",
      "Taking responsibility doesn't authorize dropping a mandatory safeguard.",
    ],
  ),
  q(
    "eng_client",
    "jo",
    "A status update leaves the building",
    "Jo is about to forward your update to a client. Your draft says the migration is dead in the water. The client has never seen your team's incident channel.",
    "An internal service is down. No customer data is lost. Recovery is estimated for 3 p.m., and you'll check at 2.",
    "audience",
    [
      "The migration is paused while we restore an internal service. No data is lost. I'll update you at 2 with the recovery estimate.",
      "We're dead in the water until about 3. I'll send an update at 2.",
      "Tell them it's basically done. The service will probably recover.",
    ],
    [null, "water", "chickens"],
    [
      "Forwarding that. It answers the question before they have to ask it.",
      "I'll translate 'dead in the water' before I forward this.",
      "They'll plan around 'done.' We can't send that.",
    ],
    [
      "You explain the impact and next check without presenting an estimate as a promise.",
      "The timing helps, but the dramatic shorthand leaves the client guessing about impact.",
      "You turn an uncertain recovery into a misleading completion claim.",
    ],
  ),
  q(
    "eng_reuse",
    "dev",
    "The wheel has a new requirement",
    "Dev wants to use the old tracker for a restricted client project. Its welcome screen still says 'Sharing is caring.'",
    "The old tracker cannot restrict access. The approved secure tracker can, and setup takes twenty minutes.",
    "meaning",
    [
      "Let's use the secure tracker. Reusing the old one won't meet the access requirement.",
      "Let's circle back tomorrow about which tracker to use.",
      "Don't reinvent the wheel. Put the restricted files in the old tracker.",
    ],
    ["wheel", "circle_back", "wheel"],
    [
      "Twenty minutes. Fine. I'll retire the sharing slogan.",
      "We need to upload the files this afternoon.",
      "The access requirement still applies to wheels.",
    ],
    [
      "Reuse is useful only when the existing solution meets the actual need.",
      "You avoid the unsafe choice but delay a decision with a suitable approved option.",
      "The familiar phrase doesn't override a required access restriction.",
    ],
  ),
  q(
    "eng_public",
    "robin",
    "Reply all has entered the chat",
    "Robin put the wrong date in a team update. You notice it before anyone books travel. Their manager is copied, along with a distribution list called Everyone Apparently.",
    "The correct date is confirmed. Everyone needs the correction now; no one needs a public account of who made the mistake.",
    "audience",
    [
      "Quick correction for everyone's calendars: the visit is Thursday the 12th. I'll update the shared invite now.",
      "Robin, you dropped the ball on the date. It's Thursday the 12th.",
      "News flash, buddy. Maybe check a calendar before replying all.",
    ],
    [null, "drop_ball", "news_flash"],
    [
      "Thanks. I'll check the travel note too.",
      "The date needed correcting. My performance review wasn't on the agenda.",
      "Can we get the right date to the team?",
    ],
    [
      "You correct the shared information and repair the invite without assigning public blame.",
      "The date is useful, but calling out Robin adds embarrassment without helping the correction.",
      "Sarcasm neither supplies the date nor repairs the invite.",
    ],
  ),
  q(
    "eng_dependency",
    "jo",
    "Waiting, with a next step",
    "Jo can't schedule tomorrow's rollout without your test result. Dev has offered to put 'pending' in a larger font.",
    "Tests finish at 2. Jo needs a decision by 3. You own the test run and can send a result at 2:15.",
    "timing",
    [
      "I'll send the test result at 2:15 so you can schedule before 3. If it fails, I'll include the blocker and next step.",
      "Let's circle back after the tests finish.",
      "Let's get the ball rolling. Schedule it as passed now.",
    ],
    ["circle_back", "circle_back", "ball_rolling"],
    [
      "2:15 works. I'll hold the slot until then.",
      "Will you send it, or should I chase you?",
      "I'm scheduling a rollout, not a prediction contest.",
    ],
    [
      "You own the return time and account for both possible results before Jo's deadline.",
      "Waiting is reasonable, but the handoff still has no owner or time.",
      "An unfinished test can't support a confirmed rollout.",
    ],
  ),
  q(
    "eng_incident",
    "mara",
    "The rollback nobody wants to own",
    "Your change broke an internal report. Mara asks for an update. The incident template contains six fields and an inspirational quote.",
    "Your change caused it. Rollback is approved and takes five minutes. Mara needs the repair and a check-in, not a guess about someone else's code.",
    "accountability",
    [
      "My change caused this. I'll roll it back now, verify the report, and update you in ten minutes.",
      "I dropped the ball. I'll investigate after lunch.",
      "The data team probably broke it. I'll wait for them.",
    ],
    ["drop_ball", "drop_ball", null],
    [
      "Do that. Save the quote for the postmortem.",
      "We already have an approved way to restore the report.",
      "We traced it to your change. Please roll it back.",
    ],
    [
      "You own the cause and use the available repair with a clear verification time.",
      "The apology is honest, but waiting leaves a fixable outage running.",
      "Unsupported blame delays the repair you can make now.",
    ],
  ),
];

export const ENGINEER_INBOX: Question[] = [
  q(
    "eng_mail_capacity",
    "mara",
    "Before I promise this to Sales",
    "FROM: Mara\nSales wants an extra demo today. Can you take it without moving anything?",
    "You can't do both. Mara can move the internal write-up; the client fix is due today.",
    "accountability",
    [
      "I can do the demo if we move the internal write-up to tomorrow. The client fix stays today. Can you approve that?",
      "I'm short on bandwidth, but I'll try both.",
      "Sure. I'll quietly move the client fix.",
    ],
    ["bandwidth", "bandwidth", null],
    [
      "Approved. I'll tell Sales what we can deliver.",
      "I need a commitment I can actually give Sales.",
      "That fix was already promised to the client.",
    ],
    [
      "You ask the decision-maker to approve a specific, workable tradeoff.",
      "An effort promise leaves the capacity conflict unresolved.",
      "You move an external commitment without approval.",
    ],
  ),
  q(
    "eng_mail_status",
    "jo",
    "Client wording, please",
    "FROM: Jo\nCan I say the demo is confirmed? They're booking their afternoon around it.",
    "Mara approved your time. The demo environment still needs a check at noon. You'll know by 12:15, before the client's 1 p.m. cutoff.",
    "audience",
    [
      "My time is approved; the environment check is still pending. I'll confirm by 12:15, before their cutoff.",
      "Let's not count our chickens. I'll let you know sometime.",
      "Confirmed. Mara approved my time, so we're good.",
    ],
    ["chickens", "chickens", null],
    [
      "I'll hold the slot and wait for your 12:15 update.",
      "They need an answer before one. When will you know?",
      "Your calendar isn't the demo environment.",
    ],
    [
      "You separate the approval you have from the check still needed and set a useful deadline.",
      "Caution fits, but the client still needs a reliable return time.",
      "One completed prerequisite doesn't make the whole demo confirmed.",
    ],
  ),
  q(
    "eng_mail_repair",
    "dev",
    "A very public draft",
    "FROM: Dev\nI sent the old setup guide to the demo group. Should I explain that the folder names confused me?",
    "You renamed the shared folder without updating its link. The correct guide is ready. Everyone on the thread needs it before the demo.",
    "accountability",
    [
      "I missed the link update. I'll send the correct guide to the whole thread now and check access before the demo.",
      "I dropped the ball on the link. Sorry, Dev.",
      "Tell them you picked the wrong file. No need to mention my rename.",
    ],
    ["drop_ball", "drop_ball", null],
    [
      "Thanks. I'll check the demo steps once they have it.",
      "Can you get the right guide to the group?",
      "That would leave them with the wrong guide and me with the blame.",
    ],
    [
      "You own your part and repair the information for everyone affected.",
      "The apology reaches Dev but doesn't fix the group's outdated guide.",
      "Shifting blame neither corrects the guide nor owns your missed update.",
    ],
  ),
];

export const ENGINEER_REVIEWS: Question[] = [
  q(
    "eng_review_scope",
    "mara",
    "One promise too many",
    "A client asks for a new chart by Friday. Your current export fix is also promised for Friday.",
    "You can finish only one. Mara can negotiate dates. Neither client commitment may move without her approval.",
    "accountability",
    [
      "I can finish one by Friday. Can you agree a new date with the client before I commit to the chart?",
      "I'm out of bandwidth. I'll do whichever is easier first.",
      "I'll promise both and explain the delay on Friday.",
    ],
    ["bandwidth", "bandwidth", null],
    [
      "Send me the estimates. I'll resolve the dates with them.",
      "The order needs to follow our commitments, not convenience.",
      "That gives the client two promises we already know we can't keep.",
    ],
    [
      "You make the constraint explicit and take the decision to the person authorized to negotiate it.",
      "You state a limit but make an unauthorized priority choice.",
      "Knowingly promising impossible dates hides the problem until it's harder to repair.",
    ],
  ),
  q(
    "eng_review_audience",
    "mara",
    "The board doesn't read the incident channel",
    "Mara needs one sentence for a board update. Internally, the team calls the project dead in the water.",
    "A supplier outage blocks deployment. Customer service continues normally. The next supplier update is at 4; recovery time is unknown.",
    "audience",
    [
      "Deployment is paused by a supplier outage; customer service is unaffected. We'll update after the supplier's 4 p.m. check-in.",
      "We're dead in the water. More at 4.",
      "The supplier will have us running by 4.",
    ],
    [null, "water", null],
    [
      "That's the impact and the next update. I can use it.",
      "They'll ask whether customers have lost service.",
      "Four is an update time, not a recovery promise.",
    ],
    [
      "You translate internal shorthand into impact and preserve the uncertainty about recovery.",
      "The shorthand omits the distinction the board needs.",
      "You turn an update deadline into an unsupported recovery commitment.",
    ],
  ),
  q(
    "eng_review_reuse",
    "mara",
    "A wheel with the right permissions",
    "The team proposes building a fresh tool for restricted support tickets.",
    "An approved tool already meets the access and reporting requirements. Its owner can grant access today. Building another takes a week.",
    "meaning",
    [
      "Let's not reinvent the wheel. Ask the owner for access to the approved tool today.",
      "Let's circle back next week and compare more options.",
      "Build a new one. Approved tools are always too slow.",
    ],
    ["wheel", "circle_back", null],
    [
      "Good. We can start handling tickets today.",
      "What requirement is still unresolved?",
      "A week is slower than this afternoon.",
    ],
    [
      "Here reuse fits every stated requirement and gives the team a concrete next step.",
      "Extra research has no stated gap to resolve and delays the work.",
      "You dismiss a suitable solution without evidence.",
    ],
  ),
  q(
    "eng_review_handoff",
    "mara",
    "A return time someone can use",
    "Operations needs your go/no-go before 5. The final audit arrives at 3. Dev has scheduled a 4:59 pre-decision alignment.",
    "You own the decision after reading the audit. You can review it by 3:30, leaving time to address a problem.",
    "timing",
    [
      "I'll review the audit at 3 and send a go/no-go by 3:30, with any blockers. Let's drop the 4:59 meeting.",
      "Let's circle back when the audit arrives.",
      "Give them a go now. We can read the audit afterward.",
    ],
    ["circle_back", "circle_back", "ball_rolling"],
    [
      "3:30 gives Operations time to act. Send it then.",
      "Who will send the decision, and by when?",
      "The audit is a condition of the decision.",
    ],
    [
      "You make the dependency, owner and decision time clear, with room before the deadline.",
      "The dependency is right but the handoff remains vague.",
      "A decision before the required audit ignores the stated gate.",
    ],
  ),
];

export const ENGINEER_BANDS: Record<string, 1 | 2> = Object.fromEntries(
  [...ENGINEER_ORDINARY, ...ENGINEER_INBOX, ...ENGINEER_REVIEWS].map((q) => [
    q.id,
    q.id === "eng_reuse" || q.id === "eng_review_reuse" ? 1 : 2,
  ]),
);
