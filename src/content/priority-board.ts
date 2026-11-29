import type { PlayableRank } from "./ranks.ts";

export type BoardTask = {
  id: string;
  title: string;
  detail: string;
  minutes: number;
};
export type BoardRule =
  | { kind: "deadline"; task: string; by: number; reason: string }
  | { kind: "before"; first: string; second: string; reason: string };
export type PriorityBoard = {
  id: string;
  rank: PlayableRank;
  title: string;
  brief: string;
  tasks: BoardTask[];
  rules: BoardRule[];
};
// Packet IDs and task IDs are save contracts. Revise a packet under a new ID.
function packet(
  rank: PlayableRank,
  slug: string,
  title: string,
  brief: string,
  tasks: [string, string, number][],
  reasons: [string, string, string],
  mode: "chain" | "two-deadlines" = "chain",
): PriorityBoard {
  const cards = tasks.map(([title, detail, minutes], i) => ({
    id: String.fromCharCode(97 + i),
    title,
    detail,
    minutes,
  }));
  return {
    id: `board-${slug}-v1`,
    rank,
    title,
    brief,
    tasks: cards,
    rules: [
      {
        kind: "deadline",
        task: "a",
        by:
          cards[0].minutes + (mode === "two-deadlines" ? cards[1].minutes : 0),
        reason: reasons[0],
      },
      { kind: "before", first: "b", second: "c", reason: reasons[1] },
      mode === "chain"
        ? { kind: "before", first: "c", second: "d", reason: reasons[2] }
        : {
            kind: "deadline",
            task: "c",
            by: cards[0].minutes + cards[1].minutes + cards[2].minutes,
            reason: reasons[2],
          },
    ],
  };
}
export const PRIORITY_BOARDS: PriorityBoard[] = [
  packet(
    1,
    "printer",
    "The printer has a queue",
    "Robin needs a hand before the morning demo. One task at a time, and yes, the printer counts as a task.",
    [
      [
        "Send Robin the access code",
        "The demo room closes its guest list in 5 minutes.",
        5,
      ],
      [
        "Check the sample file",
        "Check the figures before anything goes to print.",
        10,
      ],
      ["Print the handouts", "Use the checked sample file.", 10],
      [
        "Leave handouts in the room",
        "Deliver the printed stack. The stapler is optional.",
        5,
      ],
    ],
    [
      "Robin needs the code before the guest list closes.",
      "Check the figures before printing them.",
      "The handouts need to exist before you can deliver them.",
    ],
  ),
  packet(
    1,
    "onboarding",
    "Welcome aboard. Please wait.",
    "A new starter is waiting downstairs. Dev has sent you four small requests and called them a quick favor.",
    [
      [
        "Confirm the visitor's name",
        "Reception needs a name within 15 minutes.",
        5,
      ],
      ["Activate the spare badge", "The spare badge is still disabled.", 10],
      [
        "Bring the badge downstairs",
        "Reception needs the activated badge within 20 minutes.",
        5,
      ],
      [
        "Sort the welcome stickers",
        "No deadline today. There are three shades of green.",
        10,
      ],
    ],
    [
      "Confirm the name before reception releases the visitor slot.",
      "Activate the badge before bringing it downstairs.",
      "Deliver the working badge before the visitor briefing starts.",
    ],
    "two-deadlines",
  ),
  packet(
    2,
    "build",
    "A build with somewhere to be",
    "The test server is free for half an hour. Robin wants a checked build, not a confident guess.",
    [
      [
        "Reserve the test server",
        "The reservation window closes in 5 minutes.",
        5,
      ],
      [
        "Run the smoke tests",
        "Use the reserved server to check the build.",
        15,
      ],
      [
        "Package the checked build",
        "Package only after the smoke tests finish.",
        10,
      ],
      [
        "Send the build to Robin",
        "Robin needs the packaged build, not the source folder.",
        5,
      ],
    ],
    [
      "Reserve the server while the window is open.",
      "The package must come from the tested build.",
      "Send the package after it has been created.",
    ],
  ),
  packet(
    2,
    "release-note",
    "One missing line",
    "A small release is ready. The release note currently says “various improvements,” which has improved nobody's understanding.",
    [
      [
        "Confirm the release slot",
        "The coordinator needs confirmation within 15 minutes.",
        5,
      ],
      [
        "Verify the fixed bug",
        "Check the reproduction steps against the fix.",
        10,
      ],
      [
        "Write the release note",
        "Describe the verified fix before the review in 25 minutes.",
        10,
      ],
      ["Tidy the screenshots folder", "This can wait until after review.", 5],
    ],
    [
      "Keep the release slot by confirming it on time.",
      "Verify the fix before describing it as fixed.",
      "The note must be ready for the review.",
    ],
    "two-deadlines",
  ),
  packet(
    3,
    "incident",
    "The incident after the incident",
    "The service is back. Now the team needs a reliable handoff before the next person goes on call.",
    [
      [
        "Acknowledge the on-call handoff",
        "The outgoing engineer signs off in 5 minutes.",
        5,
      ],
      [
        "Check the incident timeline",
        "Confirm the sequence against the service logs.",
        15,
      ],
      [
        "Write the handoff summary",
        "Use the checked timeline, including what remains uncertain.",
        10,
      ],
      [
        "Brief the next on-call",
        "Walk through the finished summary together.",
        10,
      ],
    ],
    [
      "Acknowledge before the outgoing engineer leaves.",
      "Check the timeline before summarizing it.",
      "Brief the next engineer using the completed summary.",
    ],
  ),
  packet(
    3,
    "design",
    "The review before the review",
    "Two teams are waiting on a design decision. Your job is to give them something they can actually review.",
    [
      ["Confirm the reviewer", "The reviewer list closes in 20 minutes.", 10],
      [
        "Measure the slow path",
        "Use a small test to check the suspected bottleneck.",
        10,
      ],
      [
        "Update the design sketch",
        "Include the measured result before the review in 30 minutes.",
        10,
      ],
      [
        "Rename the diagram layers",
        "The current names are untidy but readable.",
        5,
      ],
    ],
    [
      "Get a reviewer onto the list before it closes.",
      "Measure before making the design claim.",
      "Have the updated sketch ready when review begins.",
    ],
    "two-deadlines",
  ),
  packet(
    4,
    "coverage",
    "Everyone has a calendar",
    "A teammate is out tomorrow. Jo needs a coverage plan before today's planning meeting ends.",
    [
      [
        "Confirm who is available",
        "Availability responses close in 5 minutes.",
        5,
      ],
      [
        "List the uncovered tasks",
        "Identify what actually needs an owner.",
        10,
      ],
      [
        "Assign the coverage",
        "Use the task list rather than everyone's job title.",
        10,
      ],
      ["Publish the handoff", "Send the agreed assignments to the team.", 5],
    ],
    [
      "Check availability while people can still respond.",
      "List the gaps before assigning coverage.",
      "Publish the assignments after making them.",
    ],
  ),
  packet(
    4,
    "demo",
    "A demo, allegedly",
    "The team demo is in half an hour. Dev has prepared a transition animation. The actual feature still needs a check.",
    [
      [
        "Confirm the demo machine",
        "The equipment desk needs an answer in 15 minutes.",
        5,
      ],
      ["Test the demo path", "Run the steps on the selected machine.", 10],
      [
        "Prepare the fallback notes",
        "Use the test result; notes are due in 25 minutes.",
        10,
      ],
      ["Polish the transition slide", "A plain transition is acceptable.", 5],
    ],
    [
      "Keep the machine reservation by confirming it.",
      "Test before writing a fallback for what failed.",
      "Get the fallback notes ready before the demo briefing.",
    ],
    "two-deadlines",
  ),
  packet(
    5,
    "staffing",
    "A person is not a spreadsheet cell",
    "Two projects want the same engineer. Mara wants a staffing recommendation with an actual basis.",
    [
      [
        "Hold the decision slot",
        "Mara's assistant needs confirmation in 5 minutes.",
        5,
      ],
      [
        "Check the two project deadlines",
        "Read the commitments before moving anyone.",
        10,
      ],
      [
        "Compare the staffing options",
        "Use the confirmed deadlines and existing coverage.",
        15,
      ],
      [
        "Send the recommendation",
        "Share the comparison with your recommendation.",
        5,
      ],
    ],
    [
      "Confirm the decision slot before it is reassigned.",
      "Check commitments before comparing options.",
      "Finish the comparison before sending a recommendation.",
    ],
  ),
  packet(
    5,
    "customer",
    "The update has an audience",
    "A customer update is due soon. The account team needs facts it can repeat without calling you back.",
    [
      [
        "Acknowledge the account team's request",
        "They need confirmation within 20 minutes.",
        5,
      ],
      [
        "Verify the delivery date",
        "Confirm the date with the delivery owner.",
        15,
      ],
      [
        "Write the customer update",
        "Use the verified date; the update is due in 30 minutes.",
        10,
      ],
      [
        "Reformat the status spreadsheet",
        "The current sheet is readable and has no deadline.",
        10,
      ],
    ],
    [
      "Acknowledge while the account team is planning its call.",
      "Verify the date before making a customer-facing claim.",
      "Deliver the update before the customer call.",
    ],
    "two-deadlines",
  ),
  packet(
    6,
    "funding",
    "The budget has questions",
    "Finance needs a decision brief. A slide full of arrows will not count as a cost estimate.",
    [
      [
        "Confirm the finance slot",
        "Finance closes its agenda in 10 minutes.",
        10,
      ],
      [
        "Validate the cost estimate",
        "Check the estimate with the budget owner.",
        15,
      ],
      [
        "Compare the funding options",
        "Use the validated estimate to compare scope.",
        10,
      ],
      ["Send the decision brief", "Include the comparison in the brief.", 10],
    ],
    [
      "Confirm before finance closes the agenda.",
      "Validate costs before comparing funding options.",
      "Complete the comparison before circulating the brief.",
    ],
  ),
  packet(
    6,
    "dependency",
    "Two roadmaps, one dependency",
    "Two departments need the same release. Your briefing needs a date both teams have actually agreed to.",
    [
      [
        "Reserve the joint check-in",
        "The shared calendar slot expires in 20 minutes.",
        5,
      ],
      [
        "Confirm the dependency date",
        "Get the date from the team doing the work.",
        15,
      ],
      [
        "Update the shared roadmap",
        "Use the confirmed date before the briefing in 30 minutes.",
        10,
      ],
      [
        "Recolor the roadmap lanes",
        "Nobody is blocked by the current colors.",
        10,
      ],
    ],
    [
      "Keep the only shared calendar slot.",
      "Confirm the dependency before updating its date.",
      "Have the updated roadmap ready for the briefing.",
    ],
    "two-deadlines",
  ),
  packet(
    7,
    "promise",
    "The promise leaves the building",
    "A partner wants a launch commitment. Jo has asked you to make sure the organization can keep it.",
    [
      [
        "Acknowledge the partner's request",
        "The partner needs confirmation within 5 minutes.",
        5,
      ],
      [
        "Check delivery capacity",
        "Validate capacity with the delivery leads.",
        15,
      ],
      [
        "Approve a launch window",
        "Choose a window supported by the capacity check.",
        10,
      ],
      [
        "Send the partner commitment",
        "Communicate only the approved launch window.",
        10,
      ],
    ],
    [
      "Acknowledge before the partner closes today's planning window.",
      "Check capacity before approving a launch window.",
      "Approve the window before making the external commitment.",
    ],
  ),
  packet(
    7,
    "board-brief",
    "A board packet with numbers",
    "The board packet closes soon. The chart is attractive. Jo would also like it to be correct.",
    [
      [
        "Confirm the packet slot",
        "The coordinator closes submissions in 20 minutes.",
        5,
      ],
      ["Validate the forecast", "Check the numbers with finance.", 15],
      [
        "Write the board summary",
        "Use the validated forecast; the summary is due in 35 minutes.",
        15,
      ],
      ["Adjust the chart colors", "The existing chart is legible.", 5],
    ],
    [
      "Confirm the submission slot while it is open.",
      "Validate the forecast before summarizing it.",
      "Finish the summary before the packet closes.",
    ],
    "two-deadlines",
  ),
];
export const BOARD_BY_ID: Readonly<Record<string, PriorityBoard>> =
  Object.fromEntries(PRIORITY_BOARDS.map((b) => [b.id, b]));
