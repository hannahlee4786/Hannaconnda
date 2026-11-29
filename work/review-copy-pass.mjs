import ts from "typescript";
import { readFileSync, writeFileSync } from "node:fs";
const path = "src/content/later-career.ts",
  src = readFileSync(path, "utf8"),
  file = ts.createSourceFile(path, src, ts.ScriptTarget.Latest, true),
  changes = [];
const reviews = {
  "A blocker before a promise": [
    "Don't reinvent the wheel: add the reviewed duplicate check to the tool.",
    "A complete rewrite would give us more control, so leave today's import waiting until next quarter.",
    "Use the proven base tool unchanged to avoid new code; we can handle any duplicate records after importing.",
  ],
  "A correction without a target": [
    "Send the correct date to everyone and update the invite.",
    "Reply to the whole team explaining who made the error, but leave the correct date for someone else to send.",
    "News flash, buddy. Check a calendar before replying all.",
  ],
  "A decision before Operations closes": [
    "I'll circle back with go/no-go at 12:30, including blockers.",
    "Let's circle back after testing; Operations can ask for the result when they're ready to make their plan.",
    "Give Operations a confirmed go now so they can book the slot; we can finish the required result review later.",
  ],
  "Responsibility includes repair": [
    "I'll step up to the plate: roll back, verify and update you in ten minutes.",
    "I'll accept responsibility in the incident notes and return to the repair tomorrow when more people are available.",
    "Ask the unrelated team to take responsibility so we can keep our own incident report focused on delivery.",
  ],
  "A priority the team can follow": [
    "Our north star is successful first sessions. Fix those failures.",
    "Keep both sign-ups and first-session fixes at top priority, without changing the team's capacity or commitments.",
    "Choose sign-ups because the larger number will make a stronger success story, even if onboarding failures stay.",
  ],
  "The side issue and the real risk": [
    "Take naming offline; keep the required access check in go/no-go.",
    "Move both topics out of this meeting so the approval can finish, then arrange a follow-up after launch is approved.",
    "Remove the access concern from the minutes so the record reflects a clean approval and the team can start.",
  ],
  "Give the credit accurately": [
    "Robin designed it; I coordinated deployment.",
    "Thank everyone for pulling together, then move on without correcting the stakeholder's claim about who designed it.",
    "Accept the design credit because, as coordinator, you can represent the whole team's work as your own contribution.",
  ],
  "A decision-sized meeting": [
    "Touch base today: name owner and date with Robin, then tell Jo.",
    "Schedule a wider agenda discussion next week so everyone can have a say before anyone is assigned the handoff.",
    "Cancel the handoff from our plan without notifying Jo, so the team no longer has an unresolved dependency on paper.",
  ],
  "Preparation versus announcement": [
    "Don't count our chickens. Hold it until written approval.",
    "Send the announcement with probably approved in the subject, so the client can correct us if they disagree.",
    "Treat the successful pilot as authorization for expansion, since waiting for written approval would slow the team.",
  ],
  "Measure the actual service": [
    "Will it move the needle? Recalculate using all ticket types.",
    "Publish the easy-case result as the overall support improvement, and add the other ticket types in a later update.",
    "Make difficult cases permanently ineligible for the metric, so the team can reliably meet the resolution target.",
  ],
  "A capacity decision is yours": [
    "We have bandwidth for the repair. Move the workshop.",
    "Acknowledge the team's bandwidth problem, but ask them to try both activities without moving either commitment.",
    "Move the client repair without telling the client, since protecting our internal workshop keeps the team aligned.",
  ],
  "Private feedback, public repair": [
    "Assign the repair here; take individual feedback offline.",
    "Close the incident call to protect the employee's privacy, then leave the repair owner to be settled another day.",
    "Ask everyone on the incident call to rate the employee publicly, so the group can agree on who deserves blame.",
  ],
  "An end-to-end saving": [
    "It adds four hours overall. That won't move the needle on turnaround.",
    "Report the two-hour Engineering saving alone as the proposal's effect, then review Operations separately next month.",
    "Remove the six Operations hours from the source record so the proposal can demonstrate a consistent improvement.",
  ],
  "Tell them what is known now": [
    "Flag the risk today; circle back tomorrow with the delay estimate.",
    "Wait until the supplier has a certain estimate before mentioning any risk, even though staffing is decided today.",
    "Guarantee the original date in today's staffing decision so stakeholders can keep their existing plans unchanged.",
  ],
  "Two green plans do not make a launch": [
    "Our north star includes trained support. Approve Wednesday and explain why.",
    "Keep Friday and ask Support to improvise, since preserving the announced date may matter more than the training plan.",
    "Hide the missing training from the status pack so both departments can keep reporting the same green launch date.",
  ],
  "An exception with an end": [
    "I'll step up to the plate: record one week, an owner and review date.",
    "Approve the exception without a time limit and record it later, so the team can work while we settle the paperwork.",
    "Tell all teams that every policy is now optional, because this one authorized exception shows we trust their judgment.",
  ],
  "The actual commitment wins": [
    "Our north star is accuracy. Delay a week and tell the client.",
    "Announce Friday and explain that the agreed accuracy will arrive later, after the client has planned around delivery.",
    "Lower the accuracy threshold without telling the client, so Friday's result can be reported as meeting the promise.",
  ],
  "A decision with the full cost": [
    "Include fees and service impact before deciding what moves the needle.",
    "Hold the renewal vote using internal savings alone, then add supplier fees and slower service to next month's pack.",
    "Remove the slower cases from the evidence so the service record supports the renewal proposal we want approved.",
  ],
  "Progress is not acceptance": [
    "Don't count our chickens. Testing passed; acceptance is pending. Update Monday.",
    "Keep Customer delivery secured as the headline, but put the missing mandatory acceptance in the document's fine print.",
    "Mark the acceptance as signed in the record so the delivery headline can remain consistent with the status report.",
  ],
  "A risk in the approval record": [
    "Don't take this offline. Record the gap and pause for a costed revision.",
    "Approve the proposal now to preserve momentum, then discuss the decision-changing cost gap privately afterward.",
    "Delete the objection from the formal record so the approval appears unanimous and nobody delays the announcement.",
  ],
};
function replace(node, text) {
  changes.push({
    start: node.getStart(file),
    end: node.end,
    text: JSON.stringify(text),
  });
}
function visit(node) {
  if (
    ts.isArrayLiteralExpression(node) &&
    node.elements.length === 13 &&
    node.elements.every(
      (e) => ts.isStringLiteral(e) || e.kind === ts.SyntaxKind.NullKeyword,
    )
  ) {
    const e = node.elements,
      topic = e[0].text;
    if (reviews[topic]) reviews[topic].forEach((t, i) => replace(e[6 + i], t));
    else
      for (const index of [6, 7, 8])
        if (ts.isStringLiteral(e[index])) {
          const text = e[index].text.replace(
            /^(With our bandwidth, |To move the needle, |To play devil's advocate, )([A-Z][a-z]+)/,
            (all, prefix, word) =>
              [
                "Robin",
                "Jo",
                "Sales",
                "Support",
                "Operations",
                "Engineering",
                "Mara",
                "Dev",
              ].includes(word)
                ? all
                : prefix + word.toLowerCase(),
          );
          if (text !== e[index].text) replace(e[index], text);
        }
  }
  ts.forEachChild(node, visit);
}
visit(file);
let out = src;
for (const c of changes.sort((a, b) => b.start - a.start))
  out = out.slice(0, c.start) + c.text + out.slice(c.end);
writeFileSync(path, out);
console.log(changes.length, "copy changes");
