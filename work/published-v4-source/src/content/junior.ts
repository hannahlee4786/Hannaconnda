export type Grade = 0 | 1 | 2;
export type Skill = "meaning" | "timing" | "audience" | "accountability";
export type Phrase = {
  id: string;
  text: string;
  meaning: string;
  fit: string;
  misuse: string;
};
export type Choice = {
  id: string;
  text: string;
  grade: Grade;
  phraseId: string | null;
  reaction: string;
  explanation: string;
};
export type Question = {
  id: string;
  npc: "dev" | "robin" | "mara" | "jo";
  topic: string;
  scene: string;
  cue: string;
  skill: Skill;
  choices: [Choice, Choice, Choice];
};

export const CONTENT_VERSION = "engineer-2";
export const PEOPLE = {
  dev: {
    name: "Dev",
    role: "Engineer & meeting enthusiast",
    line: "I made a spreadsheet for the spreadsheet.",
    color: "mint",
  },
  robin: {
    name: "Robin",
    role: "Your first office ally",
    line: "You didn't hear this from me, but nobody knows what synergy means.",
    color: "rose",
  },
  mara: {
    name: "Mara",
    role: "Engineering manager",
    line: "A clear answer. That's all I'm asking.",
    color: "plum",
  },
  jo: {
    name: "Jo",
    role: "Operations, including the printer",
    line: "Tell me what happens next.",
    color: "blue",
  },
} as const;

export const PHRASES: Phrase[] = [
  {
    id: "ball_rolling",
    text: "Get the ball rolling",
    meaning: "Start doing the work.",
    fit: "The team has what it needs and is ready to begin.",
    misuse: "Saying it when someone needs you to fix a specific blocker.",
  },
  {
    id: "circle_back",
    text: "Circle back",
    meaning:
      "Return to a discussion later, ideally with a reason and a next step.",
    fit: "You're missing figures that arrive tomorrow.",
    misuse:
      "Putting off a decision you already have enough information to make.",
  },
  {
    id: "horses",
    text: "Hold your horses",
    meaning: "Slow down. The reason and tone matter.",
    fit: "A friend is about to send a draft with the wrong date.",
    misuse: "Brushing off a coworker who is ready to get started.",
  },
  {
    id: "ducks",
    text: "Get your ducks in a row",
    meaning: "Organize the things you need before moving ahead.",
    fit: "Check permissions and approvals before a launch.",
    misuse:
      "Calling for more preparation when all the checks are already done.",
  },
  {
    id: "drop_ball",
    text: "I dropped the ball",
    meaning: "Own a mistake, then say how you'll put it right.",
    fit: "You missed a handoff and can send the file now.",
    misuse: "Apologizing without fixing what went wrong.",
  },
  {
    id: "wheel",
    text: "Don't reinvent the wheel",
    meaning: "Reuse a good existing solution when it fits the need.",
    fit: "An existing tracker already solves the problem.",
    misuse: "Dismissing a new requirement the old tool can't handle.",
  },
  {
    id: "north_star",
    text: "North star",
    meaning: "A clear goal that guides a decision.",
    fit: "Choosing work based on a concrete commitment to the client.",
    misuse: "Calling something a north star without saying what it is.",
  },
  {
    id: "plate",
    text: "Step up to the plate",
    meaning: "Take responsibility for a task or a problem.",
    fit: "Volunteering to handle a task you can complete.",
    misuse: "Telling someone else to do your unfinished work.",
  },
  {
    id: "chickens",
    text: "Don't count your chickens before they hatch",
    meaning: "Don't treat an uncertain result as a done deal.",
    fit: "Wait for approval before announcing a rollout.",
    misuse: "Using caution as an excuse to avoid a routine next step.",
  },
  {
    id: "news_flash",
    text: "News flash, buddy",
    meaning:
      "A sarcastic way to correct someone. It often sounds condescending.",
    fit: "A deliberately silly line between friends who enjoy it.",
    misuse: "Correcting a teammate in front of their manager.",
  },
  {
    id: "bandwidth",
    text: "Bandwidth",
    meaning: "The time or capacity available for more work.",
    fit: "Explaining a capacity limit and suggesting what can move.",
    misuse: "Saying you're out of bandwidth without addressing an urgent need.",
  },
  {
    id: "water",
    text: "Dead in the water",
    meaning: "Unable to make progress because of a blocker.",
    fit: "A required service is down and work can't continue.",
    misuse: "Declaring a project doomed because of one small inconvenience.",
  },
];

export function q(
  id: string,
  npc: Question["npc"],
  topic: string,
  scene: string,
  cue: string,
  skill: Skill,
  replies: [string, string, string],
  phrases: [string | null, string | null, string | null],
  reactions: [string, string, string],
  explanations: [string, string, string],
): Question {
  return {
    id,
    npc,
    topic,
    scene,
    cue,
    skill,
    choices: replies.map((text, i) => ({
      id: `${id}_${i}`,
      text,
      grade: (2 - i) as Grade,
      phraseId: phrases[i],
      reaction: reactions[i],
      explanation: explanations[i],
    })) as Question["choices"],
  };
}

export const ORDINARY: Question[] = [
  q(
    "kickoff",
    "dev",
    "A kickoff for the kickoff",
    "Dev has booked a meeting to decide whether the team needs another meeting. Somehow, you've been asked to start it.",
    "The requirements are approved. Everyone is here. Nothing is blocking the work.",
    "meaning",
    [
      "Let's get the ball rolling. We can start the first task now.",
      "Let's circle back after we've started.",
      "Hold your horses. This ain't my first rodeo.",
    ],
    ["ball_rolling", "circle_back", "horses"],
    [
      "Great. I'll close the agenda so we can get started.",
      "Okay. But can we start first?",
      "Nobody asked about the rodeo, Jules.",
    ],
    [
      "Starting is useful here: the team has what it needs.",
      "A check-in later could help, but this doesn't clearly get the work started.",
      "There's no reason to slow down, and this sounds dismissive.",
    ],
  ),
  q(
    "handoff",
    "robin",
    "The mysteriously missing file",
    "Robin is waiting for a file you promised yesterday. You spot it on your desktop, right next to a folder called FINAL_final_2.",
    "You missed the handoff. Robin needs the file now, and it's ready to send.",
    "accountability",
    [
      "I dropped the ball. I'll send it now and confirm you've got it.",
      "I dropped the ball. Sorry about that.",
      "News flash, buddy. Everyone's busy.",
    ],
    ["drop_ball", "drop_ball", "news_flash"],
    [
      "Thanks. I'll pass it along to the team.",
      "Thanks, but I still need the file.",
      "I was asking about the file, Jules.",
    ],
    [
      "You own the mistake and give Robin an immediate repair.",
      "The apology is fair, but the file is still sitting on your desktop.",
      "Sarcasm doesn't fix the missed handoff and puts the blame on Robin.",
    ],
  ),
  q(
    "tracker",
    "dev",
    "The spreadsheet multiverse",
    "Dev proposes a new tracker to track the old tracker. It has twelve tabs and a tab explaining the tabs.",
    "The existing tracker already covers every requirement. Dev is open to a simpler suggestion.",
    "meaning",
    [
      "Let's not reinvent the wheel. The current tracker already covers this.",
      "Let's circle back on the new tracker next week.",
      "News flash, buddy. Your spreadsheet is terrible.",
    ],
    ["wheel", "circle_back", "news_flash"],
    [
      "Okay. I'll move my notes into the current tracker.",
      "Perfect. That gives me a week to add tabs.",
      "You could’ve just said we don’t need another one.",
    ],
    [
      "Reusing the existing solution addresses the actual need without extra work.",
      "Deferring doesn't solve the duplication and invites more work.",
      "The insult makes a reasonable suggestion harder to hear.",
    ],
  ),
  q(
    "approval",
    "jo",
    "The launch that isn't quite a launch",
    "Someone has drafted a celebratory announcement. The confetti budget is, somehow, already approved.",
    "The client hasn't approved the rollout. Jo asks whether to announce that it's confirmed.",
    "timing",
    [
      "Let's not count our chickens before they hatch. Get approval first.",
      "Let's get our ducks in a row by drafting a nicer announcement.",
      "Let's get the ball rolling. Announce that it's confirmed.",
    ],
    ["chickens", "ducks", "ball_rolling"],
    [
      "Right. I'll hold the announcement.",
      "That can wait. Has the client approved it?",
      "We can’t call it confirmed without the client’s approval.",
    ],
    [
      "You distinguish a promising plan from a confirmed result.",
      "Preparation is useful, but it doesn't answer whether approval exists.",
      "Starting quickly isn't a reason to announce an unapproved commitment.",
    ],
  ),
  q(
    "numbers",
    "mara",
    "The report with no numbers",
    "Mara asks for a final forecast. Finance hasn't sent the figures, and even Dev agrees that guessing isn't a methodology.",
    "The figures arrive at 2 p.m. Mara doesn't need the forecast until 4 p.m.",
    "timing",
    [
      "Let's circle back at 2:30, once Finance sends the figures.",
      "Let's circle back sometime.",
      "We're dead in the water. Cancel the whole forecast.",
    ],
    ["circle_back", "circle_back", "water"],
    [
      "Good. I'll leave a gap at 2:30.",
      "Can you give me a time?",
      "Finance will have the figures at two. We have time.",
    ],
    [
      "The delay has a reason, a concrete next step and room before the deadline.",
      "Deferring makes sense, but without a time the task can drift.",
      "The temporary wait doesn't justify abandoning the work.",
    ],
  ),
  q(
    "capacity",
    "robin",
    "One more tiny favor",
    "Robin asks you to take a task that will take an hour. Your afternoon already contains a deadline and a meeting about reducing meetings.",
    "You can help if one existing task moves. Robin can approve that tradeoff.",
    "audience",
    [
      "I don't have the bandwidth for both. Can we move the summary so I can help?",
      "I don't have the bandwidth. Sorry.",
      "Step up to the plate, Robin. Do it yourself.",
    ],
    ["bandwidth", "bandwidth", "plate"],
    [
      "Yes, let’s move the summary. Thanks for checking.",
      "All right. I’ll see if someone else can help.",
      "I was asking if you had time to help.",
    ],
    [
      "You make the capacity limit clear and offer a workable tradeoff.",
      "The limit is honest, but you miss the chance to negotiate a solution.",
      "You turn a capacity discussion into a personal jab.",
    ],
  ),
];

export const INBOX: Question[] = [
  q(
    "mail_start",
    "dev",
    "Re: Re: Can we start?",
    "FROM: Dev\nThe checklist is complete and Mara has approved the task. Should we get going?",
    "All prerequisites are complete. Dev needs a clear go-ahead.",
    "meaning",
    [
      "Let's get the ball rolling. Start with the first checklist item.",
      "Let's get our ducks in a row again, just in case.",
      "We're dead in the water. Cancel it.",
    ],
    ["ball_rolling", "ducks", "water"],
    [
      "On it. I’ll start with the first item.",
      "I have made a new checklist. This is who I am now.",
      "What’s blocking us? We finished the checklist.",
    ],
    [
      "A clear next step suits a team that's ready.",
      "Repeating finished preparation adds delay.",
      "There isn't a blocker to justify stopping.",
    ],
  ),
  q(
    "mail_file",
    "robin",
    "Quick question about yesterday",
    "FROM: Robin\nI never received your slides. The client call is in ten minutes. Can you send them?",
    "The slides are ready. You forgot to share them.",
    "accountability",
    [
      "I dropped the ball. Sending them now, and I'll check you can open them.",
      "I dropped the ball. I'll try to be better next time.",
      "News flash, buddy. Check your inbox harder.",
    ],
    ["drop_ball", "drop_ball", "news_flash"],
    [
      "Got them. I’m opening the file now.",
      "Can you send them before the call?",
      "I checked. You haven’t sent them.",
    ],
    [
      "Owning the mistake plus an immediate repair meets the urgent need.",
      "The apology doesn't get the slides to Robin.",
      "The problem was your missed send, not Robin's inbox skills.",
    ],
  ),
  q(
    "mail_wait",
    "jo",
    "Please confirm before we send",
    "FROM: Jo\nThe legal approval arrives tomorrow morning. Our announcement isn't due until Friday. When should we finalize it?",
    "The missing approval arrives before the deadline.",
    "timing",
    [
      "Let's circle back tomorrow at 11, after approval arrives.",
      "Let's circle back eventually.",
      "Let's get the ball rolling. Send it without approval.",
    ],
    ["circle_back", "circle_back", "ball_rolling"],
    [
      "Tomorrow at eleven works. Thanks.",
      "When should I put this on the calendar?",
      "Please wait for the approval. That’s why I asked.",
    ],
    [
      "A specific return time accounts for the dependency and deadline.",
      "Waiting makes sense, but 'eventually' leaves the next step unclear.",
      "Starting is not a substitute for a required approval.",
    ],
  ),
];

export const REVIEWS: Question[] = [
  q(
    "review_fix",
    "mara",
    "A small accountability check",
    "A test failed because you forgot to upload the config. Mara asks what you'll do next.",
    "The config is ready and uploading it will unblock the test.",
    "accountability",
    [
      "I dropped the ball. I'll upload it now and rerun the test.",
      "I dropped the ball. That's unfortunate.",
      "News flash, buddy. Tests fail.",
    ],
    ["drop_ball", "drop_ball", "news_flash"],
    [
      "Good. Let me know when the test passes.",
      "And what are you going to do about it?",
      "I need a plan to fix it.",
    ],
    [
      "You take responsibility and give a concrete repair.",
      "Acknowledging it is a start, but the blocker remains.",
      "Dismissing the failure doesn't address your missed step.",
    ],
  ),
  q(
    "review_plan",
    "mara",
    "Before you press launch",
    "Mara asks whether the team is ready to launch. The code is done, but nobody has checked permissions or obtained the required sign-off.",
    "The permissions and sign-off are mandatory, and neither is complete.",
    "timing",
    [
      "Let's get our ducks in a row: check permissions and get sign-off first.",
      "Let's circle back sometime next week.",
      "Let's get the ball rolling. Launch now.",
    ],
    ["ducks", "circle_back", "ball_rolling"],
    [
      "Yes. Get those checks done before launch.",
      "Who’s going to handle the missing checks?",
      "We’re not ready to launch yet.",
    ],
    [
      "You identify and organize the missing prerequisites.",
      "Deferring doesn't identify who will complete the missing steps.",
      "The team hasn't met the explicit launch conditions.",
    ],
  ),
  q(
    "review_goal",
    "mara",
    "A goal for the meeting",
    "Two possible tasks compete for today's work. One fixes the exact issue promised to the client. The other changes the presentation colors.",
    "The client commitment is today's agreed priority, and both tasks take the same time.",
    "meaning",
    [
      "Our north star is the client commitment. Fix that issue first.",
      "Let's circle back and ask everyone again.",
      "Let's get the ball rolling on the colors. They're more fun.",
    ],
    ["north_star", "circle_back", "ball_rolling"],
    [
      "That’s the commitment we made. Start there.",
      "We’ve agreed on the priority. What’s left to decide?",
      "The issue needs to be fixed before we work on the colors.",
    ],
    [
      "You use the agreed goal to choose the work that meets it.",
      "More discussion delays a decision with a clear priority.",
      "Personal preference doesn't address the agreed commitment.",
    ],
  ),
  q(
    "review_reuse",
    "mara",
    "A familiar wheel",
    "A new request needs an issue tracker. The existing approved tracker meets all its requirements, and its owner has confirmed access.",
    "There is no missing feature or permission that requires a new tool.",
    "meaning",
    [
      "Let's not reinvent the wheel. Use the approved tracker.",
      "Let's circle back next month on which tool to use.",
      "News flash, buddy. Build another tracker.",
    ],
    ["wheel", "circle_back", "news_flash"],
    [
      "Good. Ask the owner to add you.",
      "The work needs a tracker this week.",
      "Why do we need another tracker?",
    ],
    [
      "The existing solution fits, so reuse avoids unnecessary work.",
      "Delaying isn't useful when a suitable option is already available.",
      "The new build adds effort and the tone is needlessly abrasive.",
    ],
  ),
];

export const QUESTIONS = [...ORDINARY, ...INBOX, ...REVIEWS];
export const QUESTION_BY_ID = Object.fromEntries(
  QUESTIONS.map((item) => [item.id, item]),
) as Record<string, Question>;
export const PHRASE_BY_ID = Object.fromEntries(
  PHRASES.map((item) => [item.id, item]),
) as Record<string, Phrase>;

export function validateContent(): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const question of QUESTIONS) {
    if (ids.has(question.id)) errors.push(`Duplicate question ${question.id}`);
    ids.add(question.id);
    if (new Set(question.choices.map((c) => c.id)).size !== 3)
      errors.push(`Duplicate choices ${question.id}`);
    if (
      question.choices
        .map((c) => c.grade)
        .sort()
        .join() !== "0,1,2"
    )
      errors.push(`Invalid grades ${question.id}`);
    for (const choice of question.choices)
      if (choice.phraseId && !PHRASE_BY_ID[choice.phraseId])
        errors.push(`Unknown phrase ${choice.phraseId}`);
  }
  return errors;
}
