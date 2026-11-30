import { q, type Phrase, type Question, type Skill } from "./junior.ts";

type Scene = {
  rank: number;
  npc: Question["npc"];
  skill: Skill;
  topic: string;
  scene: string;
  cue: string;
  replies: [string, string, string];
  reasons: [string, string, string];
  reaction: string;
};
type Entry = Phrase & { scenes: [Scene, Scene] };
const entries: Entry[] = [
  {
    id: "loop_in",
    text: "Loop someone in",
    meaning:
      "Bring someone into a conversation because their work or decision is needed.",
    fit: "Include the person who can resolve a specific missing detail.",
    misuse:
      "Adding a large audience without explaining why they need to be there.",
    scenes: [
      {
        rank: 1,
        npc: "robin",
        skill: "accountability",
        topic: "The missing approver",
        scene:
          "Robin has the launch checklist open. Jo owns the building access check, but nobody has asked her about Friday.",
        cue: "Jo needs to confirm access before Robin can finish the checklist.",
        replies: [
          "I'll loop Jo in now and ask her to confirm Friday's access.",
          "I'll loop Jo in at some point today.",
          "Let's loop the whole company in and see who knows.",
        ],
        reasons: [
          "Jo owns the missing check. You include her with a specific question and act now.",
          "You found the right person, but the missing check still has no clear next step.",
          "A company-wide thread creates noise instead of asking the known owner.",
        ],
        reaction: "Please. My checklist has been staring at that empty box.",
      },
      {
        rank: 4,
        npc: "jo",
        skill: "audience",
        topic: "An update with a missing voice",
        scene:
          "Jo is preparing a customer migration update. The security lead must approve its access instructions; everyone else has already reviewed them.",
        cue: "Only the security lead's approval is missing, and the draft goes out at noon.",
        replies: [
          "I'll loop the security lead in with the access section and ask for approval before noon.",
          "I'll loop the security lead into the full chat without flagging what needs approval.",
          "I'll loop every department in after we send the draft.",
        ],
        reasons: [
          "The right reviewer gets the relevant material and the deadline before publication.",
          "The reviewer is included, but must hunt through the conversation to find the request.",
          "A broad update after publication cannot supply the approval needed beforehand.",
        ],
        reaction: "One reviewer, one section. I can work with that.",
      },
    ],
  },
  {
    id: "same_page",
    text: "On the same page",
    meaning: "Share the same understanding of a decision or plan.",
    fit: "Restate the actual agreement and check that everyone understands it.",
    misuse: "Claiming agreement while people are describing different plans.",
    scenes: [
      {
        rank: 1,
        npc: "dev",
        skill: "meaning",
        topic: "Two versions of Friday",
        scene:
          "Dev says Friday means a draft. Robin thinks the client will receive a finished release. The calendar currently says only Friday.",
        cue: "The agreed milestone is an internal draft on Friday, not a customer release.",
        replies: [
          "Let's get on the same page: Friday is the internal draft. I'll update the calendar.",
          "We're probably on the same page. I'll leave Friday on the calendar.",
          "We're on the same page, so I'll tell the client the release is Friday.",
        ],
        reasons: [
          "You make the shared meaning explicit and fix the ambiguous calendar entry.",
          "You sound agreeable, but the two interpretations are still unresolved.",
          "You turn an internal milestone into an unsupported customer promise.",
        ],
        reaction: "Excellent. One Friday instead of two.",
      },
      {
        rank: 5,
        npc: "mara",
        skill: "accountability",
        topic: "The agreement nobody wrote down",
        scene:
          "Two leads agreed to a small pilot, but one team's plan now includes a full rollout. Mara wants the mismatch settled before resources are assigned.",
        cue: "Only a ten-customer pilot is approved; a full rollout needs a separate decision.",
        replies: [
          "I'll get both leads on the same page: ten-customer pilot only, with a separate rollout decision.",
          "I'll ask whether both leads feel on the same page.",
          "Let's assume we're on the same page and fund the full rollout.",
        ],
        reasons: [
          "You restate the approved scope before committing resources.",
          "A general feeling of agreement doesn't resolve the conflicting plans.",
          "You spend against a rollout that has not been approved.",
        ],
        reaction: "Put that version in the plan and we can assign people.",
      },
    ],
  },
  {
    id: "ball_court",
    text: "The ball is in your court",
    meaning: "The next move belongs to a particular person.",
    fit: "Make the handoff and the next owner's decision clear.",
    misuse: "Passing responsibility away before you've finished your part.",
    scenes: [
      {
        rank: 1,
        npc: "robin",
        skill: "accountability",
        topic: "A handoff without the file",
        scene:
          "Robin is ready to review your spreadsheet. You finished it, but it is still sitting on your desktop.",
        cue: "Robin cannot start the review until you share the spreadsheet.",
        replies: [
          "I'll send the spreadsheet now. Then the ball is in your court for review.",
          "The ball is in your court. I'll send the spreadsheet later.",
          "The ball is in your court, so the missing spreadsheet is your problem.",
        ],
        reasons: [
          "You finish your part before naming the next owner's action.",
          "You name the next owner while withholding what they need to begin.",
          "You blame Robin for a handoff you have not made.",
        ],
        reaction: "A handoff with an actual file. My favorite kind.",
      },
      {
        rank: 6,
        npc: "mara",
        skill: "timing",
        topic: "A decision waiting on evidence",
        scene:
          "Mara can choose a launch window once your capacity assessment arrives. Your team has completed the assessment and found only Tuesday safe.",
        cue: "The assessment must reach Mara before she can make the launch decision.",
        replies: [
          "I'll send the assessment and Tuesday recommendation now. The ball is then in your court for the decision.",
          "The ball is in your court. The assessment will follow tomorrow.",
          "The ball is in your court, so I'll announce Tuesday as approved.",
        ],
        reasons: [
          "Mara receives the evidence and recommendation while retaining decision authority.",
          "You call it a decision handoff before providing the evidence required.",
          "A recommendation is not approval; the announcement bypasses Mara's decision.",
        ],
        reaction:
          "Send it over. I'll make the call with the assessment in front of me.",
      },
    ],
  },
  {
    id: "back_burner",
    text: "Put it on the back burner",
    meaning:
      "Deliberately postpone lower-priority work while something more important gets attention.",
    fit: "Defer optional work and say when you'll revisit it.",
    misuse: "Quietly postponing a required check or urgent problem.",
    scenes: [
      {
        rank: 1,
        npc: "jo",
        skill: "timing",
        topic: "The printer has priorities",
        scene:
          "Jo needs the shipping labels fixed before the courier arrives. A redesign of the label colors is optional.",
        cue: "Fixing the labels is urgent; changing their colors can wait until tomorrow.",
        replies: [
          "I'll put the color redesign on the back burner until tomorrow and fix the labels now.",
          "I'll put the redesign on the back burner, but I haven't decided what to do next.",
          "I'll put the label fix on the back burner and choose new colors.",
        ],
        reasons: [
          "You postpone the optional work, set a revisit point and handle the urgent task.",
          "The optional work can wait, but you haven't committed to the urgent repair.",
          "You defer the work needed before the courier arrives.",
        ],
        reaction: "The courier has never once complimented our color palette.",
      },
      {
        rank: 7,
        npc: "mara",
        skill: "accountability",
        topic: "A portfolio that won't fit",
        scene:
          "A new partnership dashboard competes with a contractual service repair. The same engineers would do both.",
        cue: "The service repair is contractually due this week; the dashboard has no committed date.",
        replies: [
          "Put the dashboard on the back burner until the repair ships, then review its staffing next Monday.",
          "Put the dashboard on the back burner without telling its sponsor.",
          "Put the service repair on the back burner. The dashboard will look better at the board meeting.",
        ],
        reasons: [
          "You protect the obligation and give the deferred work a clear review point.",
          "The priority is reasonable, but the sponsor still expects work that won't happen.",
          "A more visible project does not remove the contractual deadline.",
        ],
        reaction:
          "Tell the sponsor today. No surprise empty dashboard next week.",
      },
    ],
  },
  {
    id: "heads_up",
    text: "Give someone a heads-up",
    meaning: "Warn someone early about something that may affect them.",
    fit: "Share a concrete risk while there's still time to respond.",
    misuse: "Calling a late announcement an early warning.",
    scenes: [
      {
        rank: 2,
        npc: "jo",
        skill: "timing",
        topic: "A delivery that's slipping",
        scene:
          "A supplier has warned that tomorrow's parts may arrive two hours late. Jo can move the installation crew if she hears before this afternoon.",
        cue: "Jo needs the delay warning today to adjust tomorrow's crew schedule.",
        replies: [
          "I'll give Jo a heads-up now about the possible two-hour delay so she can adjust the crew.",
          "I'll give Jo a heads-up tomorrow if the parts are late.",
          "No heads-up needed. I'll mark the parts delivered.",
        ],
        reasons: [
          "You give a specific warning before the scheduling decision closes.",
          "Tomorrow's update would arrive after Jo's chance to reorganize the crew.",
          "Recording an unconfirmed delivery hides the risk and invents a completed event.",
        ],
        reaction: "Thank you. Rescheduling is easier before everyone turns up.",
      },
      {
        rank: 4,
        npc: "robin",
        skill: "audience",
        topic: "A demo with a known limitation",
        scene:
          "Robin is leading a demo this afternoon. One chart won't update automatically, but she can show a current export if she knows beforehand.",
        cue: "Robin needs the chart limitation before the demo, along with the current export.",
        replies: [
          "I'll give Robin a heads-up now and attach the export she can use in the demo.",
          "I'll give Robin a heads-up that something might look odd, without saying which chart.",
          "I'll give Robin a heads-up after the audience notices the chart.",
        ],
        reasons: [
          "The presenter gets the specific limitation and a usable alternative in time.",
          "A vague warning leaves Robin unable to prepare for the actual problem.",
          "An explanation after the audience notices is too late to help her prepare.",
        ],
        reaction:
          "Great. I'll make the static chart look like a deliberate choice.",
      },
    ],
  },
  {
    id: "close_loop",
    text: "Close the loop",
    meaning:
      "Follow up with the outcome so the people involved know what happened.",
    fit: "Confirm a fix or decision with the person waiting on it.",
    misuse: "Closing a ticket without checking or sharing the result.",
    scenes: [
      {
        rank: 2,
        npc: "robin",
        skill: "accountability",
        topic: "A fixed link nobody knows about",
        scene:
          "You repaired the shared folder link Robin reported. You tested it successfully, but Robin is still waiting for an update.",
        cue: "The fix is tested; Robin needs confirmation and the working link.",
        replies: [
          "I'll close the loop with Robin now: the fix passed, and here's the working link.",
          "I'll close the loop by telling Robin it's probably fixed.",
          "I'll close the ticket without replying. Robin can keep checking.",
        ],
        reasons: [
          "You give the waiting person the tested outcome and what they need next.",
          "You have a verified result, so an uncertain update with no link leaves work unfinished.",
          "Changing the ticket status doesn't tell Robin the problem is resolved.",
        ],
        reaction: "The suspense was becoming the main feature of that folder.",
      },
      {
        rank: 5,
        npc: "jo",
        skill: "accountability",
        topic: "A decision still waiting in chat",
        scene:
          "The launch exception was reviewed and declined. Jo is waiting to know whether she should book weekend support.",
        cue: "No exception was approved, so weekend support should not be booked.",
        replies: [
          "I'll close the loop with Jo: the exception was declined, so don't book weekend support.",
          "I'll close the loop by saying the review is finished, without sharing the decision.",
          "I'll close the discussion and let Jo assume the exception passed.",
        ],
        reasons: [
          "You communicate the actual decision and its operational consequence.",
          "Knowing a review ended doesn't tell Jo whether to book support.",
          "Silence invites an unsupported assumption and unnecessary staffing.",
        ],
        reaction: "Good. I'll leave the weekend crew off the booking.",
      },
    ],
  },
  {
    id: "radar",
    text: "On my radar",
    meaning:
      "Something is being noticed or tracked, rather than necessarily being solved.",
    fit: "Acknowledge a risk and give it an owner or a next check.",
    misuse: "Treating awareness as a completed response to an urgent problem.",
    scenes: [
      {
        rank: 2,
        npc: "dev",
        skill: "meaning",
        topic: "The alert everyone has seen",
        scene:
          "Dev points to a recurring test alert. It isn't blocking today's work, but he wants someone to check it before the next release.",
        cue: "The alert needs an owner and a check before Thursday's release.",
        replies: [
          "It's on my radar. I'll investigate tomorrow and post the result before Thursday's release.",
          "It's on my radar. That's all I can say.",
          "It's on my radar, which means the underlying issue is fixed.",
        ],
        reasons: [
          "You connect awareness to an owned action before the relevant deadline.",
          "You acknowledge the alert without taking responsibility for the requested check.",
          "Noticing an issue does not establish that it has been repaired.",
        ],
        reaction: "I'll remove 'stare at alert' from the release checklist.",
      },
      {
        rank: 6,
        npc: "mara",
        skill: "accountability",
        topic: "A risk that keeps reappearing",
        scene:
          "Three teams have mentioned the same capacity risk. No one has checked the combined demand, and Mara needs a recommendation on Friday.",
        cue: "A combined capacity assessment is required before Friday's recommendation.",
        replies: [
          "It's on my radar. I'll own the combined assessment and bring a recommendation on Friday.",
          "It's on my radar. Each team can assume another team is assessing it.",
          "It's on my radar, so I'll report that capacity is confirmed.",
        ],
        reasons: [
          "You turn awareness into ownership of the missing assessment.",
          "Shared awareness doesn't assign the cross-team work to anyone.",
          "Capacity cannot be confirmed before the assessment has been done.",
        ],
        reaction: "An owner at last. I'll expect the combined view Friday.",
      },
    ],
  },
  {
    id: "weeds",
    text: "In the weeds",
    meaning: "Deep in details that may be obscuring the larger question.",
    fit: "Return to the decision the group actually needs to make.",
    misuse:
      "Dismissing a detail that could change whether a plan is safe or possible.",
    scenes: [
      {
        rank: 2,
        npc: "dev",
        skill: "timing",
        topic: "The meeting about a font",
        scene:
          "The team must choose a pilot date in the next five minutes. The last ten minutes have been spent comparing fonts for the announcement.",
        cue: "Font choice does not affect the pilot date; the date must be settled now.",
        replies: [
          "We're in the weeds on fonts. Let's choose the pilot date now and pick the font afterward.",
          "We're in the weeds. Let's pause without choosing the date.",
          "We're in the weeds on dates. Let's finish comparing fonts first.",
        ],
        reasons: [
          "You set aside an unrelated detail and return to the immediate decision.",
          "You identify the distraction but leave the time-sensitive decision unresolved.",
          "You prioritize the irrelevant detail over the decision the meeting must make.",
        ],
        reaction: "Fine. The date can be in the default font.",
      },
      {
        rank: 7,
        npc: "mara",
        skill: "meaning",
        topic: "A detail that isn't optional",
        scene:
          "A board discussion reaches a required safety approval. Someone calls it getting in the weeds and wants to approve the launch without it.",
        cue: "The safety approval is a mandatory launch condition, not an optional detail.",
        replies: [
          "The safety approval is required. We need it before authorizing launch.",
          "Let's note the missing safety approval but leave the launch decision unchanged.",
          "We're in the weeds. Approve the launch and skip the safety check.",
        ],
        reasons: [
          "You distinguish a necessary condition from a distracting detail.",
          "Recording the missing approval doesn't satisfy the mandatory launch condition.",
          "Calling a requirement a detail does not make it optional.",
        ],
        reaction:
          "Keep the approval in the decision. We can shorten the slide instead.",
      },
    ],
  },
  {
    id: "level_set",
    text: "Level set",
    meaning: "Establish a shared starting point before discussing a plan.",
    fit: "Clarify scope, assumptions or constraints that people understand differently.",
    misuse:
      "Repeating background that is already settled while a decision waits.",
    scenes: [
      {
        rank: 3,
        npc: "robin",
        skill: "meaning",
        topic: "One pilot, three assumptions",
        scene:
          "Robin thinks the pilot includes ten users. Dev expects a hundred, and the estimate assumes ten. Work hasn't started.",
        cue: "The approved pilot covers ten users; estimates and staffing must use that number.",
        replies: [
          "Let's level set: the pilot is ten users, and our estimates and staffing need to match.",
          "Let's level set by repeating the project name, without settling the user count.",
          "Let's level set on a hundred users and keep the ten-user estimate.",
        ],
        reasons: [
          "You establish the approved scope before people build incompatible plans.",
          "Repeating a title doesn't resolve the conflicting assumption.",
          "The proposed scope and estimate still describe different amounts of work.",
        ],
        reaction: "Ten. I'll put it somewhere larger than the footnote.",
      },
      {
        rank: 4,
        npc: "mara",
        skill: "audience",
        topic: "The promise hidden in the estimate",
        scene:
          "One lead treats a rough estimate as a customer commitment. The other thinks it is an internal planning range.",
        cue: "The estimate is internal only; no date has been approved for the customer.",
        replies: [
          "Let's level set: this is an internal range. We'll agree a customer date after the review.",
          "Let's level set after the customer has received the estimate as a promise.",
          "Let's level set by calling the earliest estimate our approved customer date.",
        ],
        reasons: [
          "You clarify the estimate's status before it becomes an unsupported external commitment.",
          "Clarifying after publication would be too late to prevent the misunderstanding.",
          "You convert an internal estimate into approval that does not exist.",
        ],
        reaction: "Good. Please take 'committed' out of that draft email.",
      },
    ],
  },
  {
    id: "scope_creep",
    text: "Scope creep",
    meaning: "A project gradually taking on work beyond what was agreed.",
    fit: "Make a new request and its cost explicit before accepting it.",
    misuse:
      "Using the phrase to avoid work that was already part of the agreement.",
    scenes: [
      {
        rank: 3,
        npc: "jo",
        skill: "accountability",
        topic: "One more export",
        scene:
          "The approved report has two export formats. A third format is requested the day before delivery and would take another day.",
        cue: "The third export is new work and cannot fit the existing delivery date.",
        replies: [
          "That's scope creep unless we agree the tradeoff. We can move the date or keep the two approved formats.",
          "That's scope creep. I'll add it without changing the estimate.",
          "That's scope creep, so I'll remove one of the two formats already promised.",
        ],
        reasons: [
          "You identify the added work and ask for an explicit scope or schedule decision.",
          "Naming the extra work doesn't create the day needed to deliver it.",
          "A new request does not authorize quietly dropping an existing commitment.",
        ],
        reaction:
          "Two formats on time, or three with a new date. I'll ask which they need.",
      },
      {
        rank: 5,
        npc: "mara",
        skill: "meaning",
        topic: "A requirement gets renamed",
        scene:
          "A team wants to cut an accessibility check by calling it scope creep. The signed project plan has included the check since kickoff.",
        cue: "The accessibility check is in the approved scope and is required before delivery.",
        replies: [
          "That isn't scope creep; it's already agreed. We'll keep the check and discuss which optional work can move.",
          "We can call it scope creep in the status note while still deciding whether to do it.",
          "Let's label it scope creep and deliver without the required check.",
        ],
        reasons: [
          "You distinguish an existing requirement from a later addition and preserve the commitment.",
          "A new label doesn't change the agreed scope or resolve delivery responsibility.",
          "You drop a required part of delivery by misclassifying it as new work.",
        ],
        reaction:
          "Exactly. A requirement doesn't become new because it's inconvenient.",
      },
    ],
  },
  {
    id: "source_truth",
    text: "Single source of truth",
    meaning:
      "An agreed, maintained place to find the current authoritative information.",
    fit: "Name the official record, update it and point people to it.",
    misuse: "Creating another competing document and calling it authoritative.",
    scenes: [
      {
        rank: 3,
        npc: "dev",
        skill: "accountability",
        topic: "The three launch dates",
        scene:
          "A chat message, a slide and the project tracker list different launch dates. Mara has approved the date recorded in the tracker.",
        cue: "The project tracker contains the approved date and should be kept authoritative.",
        replies: [
          "Use the tracker as the single source of truth. I'll correct the slide and link the chat to it.",
          "Let's call the tracker the single source of truth but leave the conflicting dates where they are.",
          "I'll create a fourth date document as the new single source of truth without checking approval.",
        ],
        reasons: [
          "You name the authoritative record and remove conflicting guidance.",
          "Naming an authority doesn't help much while known contradictions still circulate.",
          "An unapproved fourth document adds another version instead of resolving the conflict.",
        ],
        reaction: "Finally, a date with fewer sequels.",
      },
      {
        rank: 6,
        npc: "jo",
        skill: "audience",
        topic: "A shared plan copied five times",
        scene:
          "Five teams need the same support plan. The operations tracker is maintained daily; copied slides go stale as soon as shifts change.",
        cue: "Everyone needs the maintained operations tracker rather than separate editable copies.",
        replies: [
          "Make the operations tracker our single source of truth and send every team the same link.",
          "Make the tracker the single source of truth, then ask each team to maintain its own copy.",
          "Make last month's exported slide the single source of truth for tomorrow's shifts.",
        ],
        reasons: [
          "Every team can consult the same maintained plan when assignments change.",
          "Separate editable copies recreate the inconsistency the shared record should prevent.",
          "An old export cannot reliably describe the current staffing plan.",
        ],
        reaction:
          "One tracker. I'll stop collecting versions like souvenir mugs.",
      },
    ],
  },
  {
    id: "goalposts",
    text: "Move the goalposts",
    meaning:
      "Change the criteria for success after work has already been planned or judged against them.",
    fit: "Point out a changed requirement and agree how to handle it.",
    misuse:
      "Treating a newly discovered mandatory risk as something that can be ignored.",
    scenes: [
      {
        rank: 3,
        npc: "robin",
        skill: "accountability",
        topic: "The finished task that keeps growing",
        scene:
          "Robin completed all three acceptance checks. A reviewer now wants a fourth feature before calling the original task done.",
        cue: "The fourth feature wasn't part of the agreed acceptance checks.",
        replies: [
          "That moves the goalposts. Let's accept the agreed work and estimate the new feature separately.",
          "That moves the goalposts. I'll add the feature without discussing time.",
          "Let's quietly change the old acceptance checks so it looks like Robin missed one.",
        ],
        reasons: [
          "You preserve the original agreement and make the new request a separate decision.",
          "Recognizing the changed criteria doesn't resolve the extra time required.",
          "Rewriting the old agreement unfairly changes how completed work is judged.",
        ],
        reaction:
          "Thank you. I was starting to think the checklist was reproducing.",
      },
      {
        rank: 7,
        npc: "mara",
        skill: "meaning",
        topic: "An inconvenient new risk",
        scene:
          "A newly discovered data leak means the planned release now fails a mandatory privacy condition. Someone says delaying it would move the goalposts.",
        cue: "The privacy condition was always mandatory; the new evidence shows the release doesn't meet it.",
        replies: [
          "This isn't moving the goalposts. The release fails an existing condition, so we need a fix before approval.",
          "Let's acknowledge the privacy issue but approve the release under the old assumption.",
          "Call it moving the goalposts and ignore the evidence so the date doesn't move.",
        ],
        reasons: [
          "The criterion hasn't changed; the evidence about compliance has changed.",
          "An old assumption cannot override current evidence that a requirement is unmet.",
          "Protecting a date does not justify ignoring a mandatory privacy condition.",
        ],
        reaction: "Correct. The condition stayed put. Our assumption didn't.",
      },
    ],
  },
  {
    id: "push_back",
    text: "Push back",
    meaning:
      "Question a request or set a limit with a concrete reason and a useful alternative.",
    fit: "Explain a real constraint before agreeing to an unrealistic demand.",
    misuse: "Refusing a reasonable request without explaining the problem.",
    scenes: [
      {
        rank: 4,
        npc: "jo",
        skill: "audience",
        topic: "A deadline missing a day",
        scene:
          "A customer asks for delivery tomorrow. The required approval takes two days, and Jo needs an answer she can forward.",
        cue: "Tomorrow is impossible with the required approval; Thursday is the earliest supported date.",
        replies: [
          "I'll push back with the approval constraint and offer Thursday as the earliest supported date.",
          "I'll push back by saying no, without offering the reason or a date.",
          "I'll promise tomorrow and push back only after we miss it.",
        ],
        reasons: [
          "You explain the constraint respectfully and give the customer a usable alternative.",
          "A bare refusal gives Jo little to explain or plan around.",
          "Agreeing to an impossible date creates a preventable missed commitment.",
        ],
        reaction: "A no with an actual Thursday attached. I can send that.",
      },
      {
        rank: 5,
        npc: "dev",
        skill: "timing",
        topic: "Two urgent tasks, one person",
        scene:
          "Dev has one engineer available. Two projects each require that engineer full-time today, and both sponsors expect completion.",
        cue: "Only one project can finish today; the sponsors need a priority decision now.",
        replies: [
          "I'll push back on promising both today and ask the sponsors to choose the priority now.",
          "I'll push back tomorrow, once both projects have missed their promises.",
          "I'll tell both sponsors their project is the only priority.",
        ],
        reasons: [
          "You surface the capacity conflict early enough for a real priority decision.",
          "Tomorrow's objection cannot prevent today's conflicting commitments.",
          "Two incompatible promises hide the constraint instead of resolving it.",
        ],
        reaction:
          "Great. I'll stop trying to schedule one person in two colors.",
      },
    ],
  },
];
export const EXTRA_PHRASES: Phrase[] = entries.map(({ scenes, ...phrase }) => {
  void scenes;
  return phrase;
});
export const EXTRA_ORDINARY: Record<number, Question[]> = Object.fromEntries(
  Array.from({ length: 7 }, (_, i) => [i + 1, []]),
);
for (const entry of entries)
  for (const s of entry.scenes) {
    const id =
      s.rank === 1
        ? `extra_${entry.id}`
        : s.rank === 2
          ? `eng_extra_${entry.id}`
          : `r${s.rank}_extra_${entry.id}`;
    EXTRA_ORDINARY[s.rank].push(
      q(
        id,
        s.npc,
        s.topic,
        s.scene,
        s.cue,
        s.skill,
        s.replies,
        [entry.id, entry.id, entry.id],
        [
          s.reaction,
          "I still need a clearer next step.",
          "That doesn't meet the requirement.",
        ],
        s.reasons,
      ),
    );
  }
export const EXTRA_QUESTIONS = Object.values(EXTRA_ORDINARY).flat();
