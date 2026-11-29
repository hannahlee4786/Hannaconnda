# Authored later-career copy

85 new reply items. Full phrasebook and interface copy are in game-copy.md. Independent content grading and playtesting remain open.

## r3_ordinary_0: The reliable wheel

Dev wants to reuse the release script. Its documentation calls every environment 'probably production.'

The script works for standard releases but has no rollback for this database change. A reviewed extension can add rollback today.

- Fit: Reuse the script with the reviewed rollback extension.

  One extension. I can delete the twelve-page replacement proposal.

  You keep the useful tool and fill the stated gap.

- Awkward: Let's rewrite the whole release system next month.

  So which problem am I solving?

  A future rewrite does not make today’s release ready.

- Misfire: Don't reinvent the wheel. Run it without rollback.

  The slide looks decisive. The plan still doesn't work.

  Reuse does not remove the rollback requirement.

## r3_ordinary_1: The objection is not a side topic

Robin interrupts the launch meeting with a concern. Dev reaches for the parking-lot slide.

Robin has found a permission bug that could expose restricted files. The team is deciding whether to launch.

- Fit: Keep this here; it changes whether we can launch.

  Thanks. The parking lot was getting crowded.

  You keep a decision-changing risk with its decision-makers.

- Awkward: Let's take it offline after the launch decision.

  What will they understand from that?

  The follow-up comes after the decision it needs to inform.

- Misfire: There are too many people here to discuss permissions.

  That's going to leave us with a bigger problem.

  Audience size does not make the risk safe to ignore.

## r3_ordinary_2: A handoff with a receipt

Jo needs a migration decision. Your test run has acquired its own progress meeting.

Results arrive at 2. You can decide by 2:30; Jo must book support before 3.

- Fit: I'll send go/no-go by 2:30, including any blocker.

  2:30. A time I can put on an actual calendar.

  You leave a useful decision window and own the handoff.

- Awkward: Let's circle back when testing is done.

  What time can I plan around?

  The dependency is named, but no handoff is promised.

- Misfire: Book support now and call the tests complete.

  We still need to meet the requirement.

  The tests are not complete yet.

## r3_ordinary_3: The easy work can wait

The dashboard has a misspelled label and a broken access check. Dev offers a spelling sprint.

Access is blocking today’s customer trial. The typo is harmless and can wait.

- Fit: Fix access first. The label can follow.

  Good. The customers were not blocked by spelling.

  You choose the work that unblocks the actual need.

- Awkward: Let's start with the low-hanging fruit and fix the label.

  What problem does that solve?

  The easy task leaves the urgent blocker untouched.

- Misfire: Run the trial with access checks disabled.

  That doesn't meet the conditions we agreed.

  Disabling the check bypasses the requirement.

## r3_ordinary_4: Your change, their incident

Robin gets paged for a service your change broke. The alert helpfully says Someone Should Look At This.

The cause is confirmed. You can apply an approved rollback; Robin must communicate customer impact.

- Fit: My change caused it. I'll roll back and send you verification in ten minutes.

  Ten minutes. I will retire Someone Should.

  You own the repair while giving Robin usable information.

- Awkward: I dropped the ball. Let me know if you need anything.

  Thanks, but what happens next?

  The apology leaves Robin to assign your next step.

- Misfire: Leave my name out of the incident update.

  That's going to leave us with a bigger problem.

  Hiding the cause undermines an accurate response.

## r3_ordinary_5: An objection with evidence

Dev is presenting a new scheduler. Everyone has already complimented the slide transitions.

The scheduler fails on a documented overnight shift. The design is still open to changes.

- Fit: One case to test: overnight shifts currently lose an hour.

  A reproducible bug. Finally, a useful transition.

  You give a concrete test while the design can change.

- Awkward: I hate to play devil's advocate, but it feels risky.

  Do I need a translation slide for that?

  An unnamed worry cannot be checked or repaired.

- Misfire: We approved the colors, so let's stop questioning it.

  I can write that down. I can't make it meet the requirement.

  Visual approval does not settle a functional failure.

## r3_mail_0: A dependency with a name

FROM: Jo
Who confirms the new support schedule?

Robin confirms staffing at noon. You must send Jo the final schedule by 1.

- Fit: I'll get Robin's noon confirmation and send you the schedule by 1.

  One owner. I can work with that.

  You name the dependency and own the return time.

- Awkward: Let's touch base after staffing is sorted.

  What time can I plan around?

  No one owns the return message or its deadline.

- Misfire: Treat the unconfirmed schedule as final.

  That leaves me with a promise I can't use.

  Staffing is not confirmed yet.

## r3_mail_1: The reusable template

FROM: Dev
Can we use last quarter’s access template?

Its approval steps are correct, but its owner list is outdated. Today’s owners are confirmed.

- Fit: Let's not reinvent the wheel. Keep the approval steps and update the owner list.

  A template with people who still work on the project. Nice.

  You retain the useful structure and repair its known gap.

- Awkward: Keep the stale owners and ask people to forward requests.

  So which problem am I solving?

  Forwarding adds avoidable uncertainty to a known ownership change.

- Misfire: Remove approvals so the old names don't matter.

  I'll put that under Unresolved.

  The required approval steps still apply.

## r3_mail_2: The wrong version reached the team

FROM: Robin
The release team has your old checklist.

You sent the old version. The corrected checklist is ready; the team has not started.

- Fit: I dropped the ball and sent the old checklist. I'll replace it and tell the team before they start.

  Before they start. Excellent timing for accurate instructions.

  You own the error and repair it before it affects work.

- Awkward: Sorry about the old checklist. The right one exists.

  Thanks, but what happens next?

  The apology does not get the right checklist to its users.

- Misfire: Let them discover the differences during release.

  Can we go back to what actually happened?

  You knowingly leave the team with wrong instructions.

## r3_review_0: A blocker before a promise

A proven import tool lacks required duplicate detection for this customer.

A reviewed add-on provides duplicate detection today; the base tool alone is insufficient.

- Fit: Don't reinvent the wheel: add the reviewed duplicate check to the tool.

  That is a complete plan.

  You reuse what works and meet the new requirement.

- Awkward: A complete rewrite would give us more control, so leave today's import waiting until next quarter.

  What problem does that solve?

  A later rebuild does not meet today’s need.

- Misfire: Use the proven base tool unchanged to avoid new code; we can handle any duplicate records after importing.

  That doesn't meet the conditions we agreed.

  The base tool violates the stated requirement.

## r3_review_1: A correction without a target

A peer published a wrong maintenance date to the whole team.

The correct date is confirmed; the whole team needs the correction now.

- Fit: Send the correct date to everyone and update the invite.

  The calendar is repaired.

  You repair the information for its audience.

- Awkward: Reply to the whole team explaining who made the error, but leave the correct date for someone else to send.

  What will they take that to mean?

  Blame does not provide the missing date.

- Misfire: News flash, buddy. Check a calendar before replying all.

  We need a plan we can actually deliver.

  Ridicule does not correct the plan.

## r3_review_2: A decision before Operations closes

A test result arrives at noon. Operations needs go/no-go by 2.

You own the decision and can finish review by 12:30.

- Fit: I'll circle back with go/no-go at 12:30, including blockers.

  Operations has time to act.

  You name an owner and useful return time.

- Awkward: Let's circle back after testing; Operations can ask for the result when they're ready to make their plan.

  When will I have a decision?

  The handoff still has no time.

- Misfire: Give Operations a confirmed go now so they can book the slot; we can finish the required result review later.

  We're still responsible for getting this right.

  The decision depends on the missing result.

## r3_review_3: Responsibility includes repair

Your configuration change broke a report.

The cause is confirmed; an approved rollback takes five minutes.

- Fit: I'll step up to the plate: roll back, verify and update you in ten minutes.

  That is ownership I can use.

  You own and repair the confirmed cause.

- Awkward: I'll accept responsibility in the incident notes and return to the repair tomorrow when more people are available.

  Who owns the next step?

  The apology leaves a fixable failure running.

- Misfire: Ask the unrelated team to take responsibility so we can keep our own incident report focused on delivery.

  That doesn't meet the conditions we agreed.

  The blame contradicts the evidence.

## r3_meeting_0: The tool meeting has a missing check

Dev proposes reusing the release checklist. The meeting has already approved its font.

The checklist works except that the required rollback owner is blank. You can name Robin today.

- Fit: Let's not reinvent the wheel. Reuse the checklist and name Robin as rollback owner.

  I will put that in the minutes. In the decision section, for once.

  You resolve the stated decision without dropping its conditions.

- Awkward: Reuse it and ask someone to sort ownership later.

  Can I put a name next to that action item?

  The decision remains unresolved or outruns a required condition.

- Misfire: Ship without a rollback owner.

  The slide looks decisive. The plan still doesn't work.

  You contradict the condition needed for a valid decision.

## r3_meeting_1: The checklist still needs a name

You said: “Ship without a rollback owner.” Dev stops before acting on your reply. The plan needs correcting. Jo needs the owner recorded in the shared checklist before the release team uses it.

The checklist works except that the required rollback owner is blank. You can name Robin today.

- Fit: Correct the decision: Robin owns rollback. Record it and notify Jo before release.

  Robin's in the checklist. I can stop drawing arrows to 'someone.'

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I'll put that under Unresolved.

  Announcing it doesn't fix the wrong record.

## r3_meeting_2: The checklist still needs a name

You said: “Reuse it and ask someone to sort ownership later.” Dev still needs a decision before anyone can start. Jo needs the owner recorded in the shared checklist before the release team uses it.

The checklist works except that the required rollback owner is blank. You can name Robin today.

- Fit: Correct the decision: Robin owns rollback. Record it and notify Jo before release.

  Robin's in the checklist. I can stop drawing arrows to 'someone.'

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I can write that down. I can't make it meet the requirement.

  Announcing it doesn't fix the wrong record.

## r3_meeting_3: The checklist still needs a name

You said: “Let's not reinvent the wheel. Reuse the checklist and name Robin as rollback owner.” Dev records the decision. Jo needs the owner recorded in the shared checklist before the release team uses it.

The checklist works except that the required rollback owner is blank. You can name Robin today.

- Fit: Record Robin in the shared checklist and notify Jo before release.

  Robin's in the checklist. I can stop drawing arrows to 'someone.'

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  The slide looks decisive. The plan still doesn't work.

  Announcing it doesn't fix the wrong record.

## r4_ordinary_0: A lead cannot clone Tuesday

Two teams request your only available engineer. Both tickets are marked Extremely First.

The customer repair is promised today; the internal prototype can move with Mara’s approval.

- Fit: We don't have the bandwidth for both. Keep the repair today; can the prototype move to Thursday?

  Thursday works. I will rename one of the Firsts.

  You protect the commitment and seek approval for the tradeoff.

- Awkward: I'll ask the engineer to try both.

  Who owns the next step?

  Trying both does not resolve a known capacity conflict.

- Misfire: Move the customer repair without telling anyone.

  That doesn't meet the conditions we agreed.

  You change a commitment without authorization.

## r4_ordinary_1: Credit belongs in the room

A stakeholder credits you for Robin’s fix. Robin is on the call, looking at the mute button.

Robin designed and delivered the fix; you coordinated the rollout.

- Fit: Robin built the fix; I coordinated its rollout.

  Thanks. I can unmute for the technical questions.

  You give accurate, specific credit without derailing the update.

- Awkward: The team stepped up. Anyway, next slide.

  What will they understand from that?

  The vague team credit misses the direct misattribution.

- Misfire: Yes, I delivered that fix myself.

  That's going to leave us with a bigger problem.

  You claim work someone else did.

## r4_ordinary_2: An agenda with an exit

Dev has scheduled a recurring hour to discuss whether the team needs a recurring hour.

Jo only needs an owner and date for a handoff. Both can be settled in ten minutes today.

- Fit: Let's use ten minutes today to name the owner and date, then cancel the series.

  Ten minutes. I will need a smaller agenda template.

  You bound the coordination and define its result.

- Awkward: Let's touch base next week about the agenda.

  Should I put an actual time on the invite?

  A later agenda discussion misses today’s handoff.

- Misfire: Cancel everything and let Jo work out the handoff.

  I can write that down. I can't make it meet the requirement.

  Canceling the meeting does not resolve the dependency.

## r4_ordinary_3: One goal, two attractive charts

The team can improve sign-up counts or reduce failed onboarding. Dev has colored both arrows green.

The agreed quarterly goal is successful onboarding. New sign-ups already exceed capacity.

- Fit: Our north star is completed onboarding; fix the failure step.

  Good. A green arrow that means something.

  You use the agreed outcome to resolve the tradeoff.

- Awkward: Let's maximize both this week with the same people.

  Does that get the work where it needs to go?

  You do not reconcile the capacity constraint.

- Misfire: Choose sign-ups because that chart is easier to raise.

  That leaves me with a promise I can't use.

  The easier metric does not represent the agreed outcome.

## r4_ordinary_4: Keep the risk; move the details

A steering meeting is getting lost in a naming argument. The release risk has already been recorded.

Names do not affect today’s go/no-go. Mara and Dev can settle them tomorrow before documentation locks.

- Fit: Record Mara and Dev for tomorrow’s naming decision; finish go/no-go now.

  Thank you. The filename can survive one night without a committee.

  You move only the side issue and preserve its owner and deadline.

- Awkward: Let's take everything offline, including go/no-go.

  What will they take that to mean?

  You postpone the actual purpose of this meeting.

- Misfire: Erase the recorded risk so we can finish faster.

  We need a plan we can actually deliver.

  A shorter agenda is not permission to hide a material risk.

## r4_ordinary_5: A quiet correction that reaches everyone

You gave Robin an outdated milestone date. Robin has already forwarded it to two partner teams.

The correct date is confirmed. Both partner teams need it now to stop booking the wrong slot.

- Fit: I sent the wrong date. I'll correct both teams and the shared plan now.

  I will cancel my apology-forwarding workflow.

  You repair the information wherever your mistake traveled.

- Awkward: I dropped the ball. I'll apologize to you privately.

  Thanks, but what happens next?

  A private apology does not correct the downstream plans.

- Misfire: Tell the teams Robin misunderstood the date.

  Can we go back to what actually happened?

  Blaming Robin contradicts the known cause.

## r4_mail_0: Two owners is no owner

FROM: Mara
Both teams say the other owns the handoff.

You lead the joint delivery. You can assign Robin as owner with Jo accepting the handoff tomorrow.

- Fit: Robin owns delivery; Jo accepts it tomorrow. I'll confirm that with both.

  That is finally a handoff, rather than a philosophical question.

  You make ownership and acceptance explicit.

- Awkward: Both teams should step up and coordinate somehow.

  Who owns the next step?

  The request leaves the original ambiguity intact.

- Misfire: Remove the handoff from the plan.

  That doesn't meet the conditions we agreed.

  Deleting a dependency does not deliver it.

## r4_mail_1: A meeting with one purpose

FROM: Dev
Should I invite twelve people to discuss the file name?

Only Robin and Jo use the file. They can settle its name before today’s upload.

- Fit: Robin and Jo can touch base before today's upload and settle the name. No wider meeting needed.

  Two invites. My calendar looks strangely calm.

  You match coordination to the people and deadline involved.

- Awkward: Invite everyone next week before choosing a name.

  Should I put an actual time on the invite?

  The larger, later meeting misses the actual need.

- Misfire: Cancel the upload because naming is difficult.

  I'll put that under Unresolved.

  The issue can be resolved without abandoning delivery.

## r4_mail_2: Keep the concern visible

FROM: Robin
Can I raise the missing fallback in the go/no-go?

The fallback is required for launch and is still missing. The decision has not been made.

- Fit: Don't take this offline. Raise it in go/no-go; it changes launch readiness.

  I will put it on the agenda, above Any Other Business.

  You keep the required condition in the decision it affects.

- Awkward: Raise it privately after go/no-go.

  What will they understand from that?

  The private follow-up comes too late to inform approval.

- Misfire: Leave it out so the team looks aligned.

  Can we go back to what actually happened?

  Appearance of agreement does not satisfy a missing condition.

## r4_review_0: A priority the team can follow

A team must choose more sign-ups or fewer failed first sessions.

The agreed goal is successful first sessions; sign-ups already exceed capacity.

- Fit: Our north star is successful first sessions. Fix those failures.

  The team has a priority.

  You use the shared objective to make the choice.

- Awkward: Keep both sign-ups and first-session fixes at top priority, without changing the team's capacity or commitments.

  What problem does that solve?

  You leave the capacity conflict unresolved.

- Misfire: Choose sign-ups because the larger number will make a stronger success story, even if onboarding failures stay.

  That doesn't meet the conditions we agreed.

  The larger number is not the agreed outcome.

## r4_review_1: The side issue and the real risk

A launch meeting has a naming dispute and a missing required access check.

The name can wait until tomorrow; launch approval depends on access.

- Fit: Take naming offline; keep the required access check in go/no-go.

  The right issue stays in the room.

  You separate a side issue from a decision-changing condition.

- Awkward: Move both topics out of this meeting so the approval can finish, then arrange a follow-up after launch is approved.

  What will they take that to mean?

  The required check leaves the decision that needs it.

- Misfire: Remove the access concern from the minutes so the record reflects a clean approval and the team can start.

  We need a plan we can actually deliver.

  Erasing a concern does not resolve it.

## r4_review_2: Give the credit accurately

A stakeholder thanks you for designing Robin’s solution.

Robin designed it; you coordinated deployment.

- Fit: Robin designed it; I coordinated deployment.

  Accurate and brief.

  You accurately name both contributions.

- Awkward: Thank everyone for pulling together, then move on without correcting the stakeholder's claim about who designed it.

  Who owns the next step?

  The direct misattribution remains.

- Misfire: Accept the design credit because, as coordinator, you can represent the whole team's work as your own contribution.

  We're still responsible for getting this right.

  You claim work you did not do.

## r4_review_3: A decision-sized meeting

Jo needs an owner and date for a handoff today.

You and Robin can settle both in ten minutes.

- Fit: Touch base today: name owner and date with Robin, then tell Jo.

  A meeting with an ending.

  You coordinate around the needed outcome and deadline.

- Awkward: Schedule a wider agenda discussion next week so everyone can have a say before anyone is assigned the handoff.

  When will I have a decision?

  The later discussion misses the handoff.

- Misfire: Cancel the handoff from our plan without notifying Jo, so the team no longer has an unresolved dependency on paper.

  That doesn't meet the conditions we agreed.

  Silently removing it breaks the dependency.

## r4_meeting_0: The meeting needs a handoff

Two teams agree to touch base about a deployment. Neither has sent an invite or named an owner.

You can name Robin to deliver tomorrow, with Jo accepting it. Both teams need the same recorded handoff.

- Fit: Name Robin for tomorrow’s delivery and Jo for acceptance.

  I will put that in the minutes. In the decision section, for once.

  You resolve the stated decision without dropping its conditions.

- Awkward: Ask both teams to keep coordinating.

  Can I put a name next to that action item?

  The decision remains unresolved or outruns a required condition.

- Misfire: Tell each team the other has handled it.

  The slide looks decisive. The plan still doesn't work.

  You contradict the condition needed for a valid decision.

## r4_meeting_1: Tell both teams

You said: “Tell each team the other has handled it.” Dev stops before acting on your reply. The plan needs correcting. The decision must reach both teams in the shared plan; a private message to one person is insufficient.

You can name Robin to deliver tomorrow, with Jo accepting it. Both teams need the same recorded handoff.

- Fit: Confirm Robin delivers tomorrow and Jo accepts; record the handoff for both teams.

  Both teams have the same handoff. I'll close the coordination meeting.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I'll put that under Unresolved.

  Announcing it doesn't fix the wrong record.

## r4_meeting_2: Tell both teams

You said: “Ask both teams to keep coordinating.” Dev still needs a decision before anyone can start. The decision must reach both teams in the shared plan; a private message to one person is insufficient.

You can name Robin to deliver tomorrow, with Jo accepting it. Both teams need the same recorded handoff.

- Fit: Confirm Robin delivers tomorrow and Jo accepts; record the handoff for both teams.

  Both teams have the same handoff. I'll close the coordination meeting.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I can write that down. I can't make it meet the requirement.

  Announcing it doesn't fix the wrong record.

## r4_meeting_3: Tell both teams

You said: “Name Robin for tomorrow’s delivery and Jo for acceptance.” Dev records the decision. The decision must reach both teams in the shared plan; a private message to one person is insufficient.

You can name Robin to deliver tomorrow, with Jo accepting it. Both teams need the same recorded handoff.

- Fit: Record owner, date and acceptance in the shared plan and notify both teams.

  Both teams have the same handoff. I'll close the coordination meeting.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  The slide looks decisive. The plan still doesn't work.

  Announcing it doesn't fix the wrong record.

## r5_ordinary_0: A forecast is not a contract

The pilot looks promising. Sales has drafted a celebratory announcement with three exclamation marks.

Expansion still needs the client’s written approval. The announcement deadline is tomorrow.

- Fit: Don't count our chickens yet. Prepare the draft; send it only after written approval.

  I will keep the exclamation marks in drafts.

  You keep preparation moving without announcing an unapproved commitment.

- Awkward: Send it now and mark the approval as likely.

  What time can I plan around?

  Likely approval is still not authorization to announce.

- Misfire: The successful pilot means approval is automatic.

  That leaves me with a promise I can't use.

  A pilot result does not grant the missing approval.

## r5_ordinary_1: The metric has a denominator

A report says support is 50% faster. Dev has printed it on a very small banner.

Only easy tickets were counted; difficult tickets still wait. The goal is overall resolution time.

- Fit: To move the needle, measure all ticket types before calling this an improvement.

  Keep the banner. Fix the report.

  You connect the measure to the actual service goal.

- Awkward: Report the 50% figure without explaining the sample.

  What problem does that solve?

  The omitted sample limit makes the result misleading.

- Misfire: Stop counting difficult tickets so the target stays green.

  We need a plan we can actually deliver.

  Changing the sample to hit a target defeats the measure.

## r5_ordinary_2: Capacity is a decision

Robin has been assigned two urgent projects and is volunteering their weekend.

Both deadlines are yours to negotiate. Required incident coverage must remain staffed.

- Fit: I'll renegotiate one deadline and protect incident coverage.

  I can put the weekend back where it belongs.

  You use your authority to resolve capacity rather than passing it back.

- Awkward: I hear the bandwidth concern. Try to get both done.

  Thanks, but what happens next?

  Acknowledgment without a tradeoff leaves the conflict intact.

- Misfire: Drop incident coverage without telling Operations.

  Can we go back to what actually happened?

  You remove a required service commitment without coordination.

## r5_ordinary_3: Growth needs an owner

New hires keep waiting three days for access. The onboarding document calls this our scrappy phase.

The same missing approval causes every delay. You can assign an approver and daily backup.

- Fit: Name an approver and backup, then check the next onboarding run.

  I will remove scrappy from the error message.

  You turn a repeated scaling problem into a specific repair.

- Awkward: Call it growing pains and revisit next quarter.

  Can I put a name next to that action item?

  The label postpones an understood, fixable failure.

- Misfire: Give every new hire unrestricted access instead.

  The slide looks decisive. The plan still doesn't work.

  Unrestricted access bypasses the actual approval need.

## r5_ordinary_4: A private review, a shared repair

A team update has become an argument about one person’s performance. A missed customer handoff is still unresolved.

The group needs a repair owner now; individual performance belongs in a separate private conversation.

- Fit: Name the repair owner here; discuss performance privately afterward.

  That gives us a plan without turning the call into a tribunal.

  You separate the shared operational need from private feedback.

- Awkward: Take the entire incident offline without assigning a repair.

  What will they understand from that?

  You protect privacy but leave the urgent repair unowned.

- Misfire: Ask everyone to rate the person on the call.

  That's going to leave us with a bigger problem.

  Public ratings expose an individual without helping the handoff.

## r5_ordinary_5: A smaller launch with the right floor

The launch plan includes seven optional features and the required accessibility check.

Capacity allows the check plus two features. You can reduce optional scope, but cannot waive the check.

- Fit: Keep the accessibility check and pick the two essential features.

  A smaller launch. Still usable. I can schedule that.

  You narrow scope while keeping the mandatory requirement.

- Awkward: Keep all seven features and decide what slips on launch day.

  Does that get the work where it needs to go?

  You defer a known capacity decision until it is harder to repair.

- Misfire: Skip accessibility so we don't boil the ocean.

  We still need to meet the requirement.

  The phrase does not make an essential check optional.

## r5_mail_0: A number for the forecast

FROM: Jo
Can Sales quote the full rollout date?

The pilot passed. Written expansion approval is still pending; you can give a status update at 4.

- Fit: Don't count our chickens yet. The pilot passed; rollout approval is pending. I'll update Sales at 4.

  I can forward that without translating probably.

  You separate evidence from authorization and give a useful update time.

- Awkward: Quote the rollout date and add probably.

  Can I forward that without explaining it?

  A qualifier does not make an unapproved date a usable commitment.

- Misfire: Call the rollout approved because the pilot passed.

  That leaves me with a promise I can't use.

  Pilot success is not expansion approval.

## r5_mail_1: Who can approve the extra work?

FROM: Mara
Can your team add this demo?

It requires moving an internal workshop. You can approve that move; the client repair must remain today.

- Fit: With our bandwidth, approve the demo and move our workshop; keep the client repair today.

  A decision. The team will appreciate receiving one.

  You make the available authorized tradeoff.

- Awkward: Ask the team to fit everything in without changing the plan.

  Who owns the next step?

  You pass the known capacity conflict to the team.

- Misfire: Move the client repair instead and tell no one.

  We need a plan we can actually deliver.

  You silently break a protected commitment.

## r5_mail_2: The repeated access delay

FROM: Dev
Another new hire has no access. Growing pains?

The assigned approver is away every Friday. You can designate a trained backup today.

- Fit: Name the backup today and verify this hire gets approved access.

  I will update the schedule instead of the excuse.

  You address the repeated cause with an accountable fix.

- Awkward: Call it growing pains and leave next Friday unchanged.

  So which problem am I solving?

  The label leaves a predictable failure in place.

- Misfire: Share an existing employee’s login.

  I can write that down. I can't make it meet the requirement.

  Shared credentials bypass individual approved access.

## r5_review_0: Preparation versus announcement

A pilot passed, and a draft expansion announcement is ready.

Written client approval is required and still missing.

- Fit: Don't count our chickens. Hold it until written approval.

  The draft can wait.

  You preserve the required authorization.

- Awkward: Send the announcement with probably approved in the subject, so the client can correct us if they disagree.

  When will I have a decision?

  The qualifier does not authorize the announcement.

- Misfire: Treat the successful pilot as authorization for expansion, since waiting for written approval would slow the team.

  That doesn't meet the conditions we agreed.

  The pilot and approval are distinct conditions.

## r5_review_1: Measure the actual service

A team claims faster support using only its easiest cases.

The agreed measure includes all ticket types.

- Fit: Will it move the needle? Recalculate using all ticket types.

  A useful measure again.

  You use the population the measure actually covers.

- Awkward: Publish the easy-case result as the overall support improvement, and add the other ticket types in a later update.

  What problem does that solve?

  The narrower sample does not support the overall claim.

- Misfire: Make difficult cases permanently ineligible for the metric, so the team can reliably meet the resolution target.

  We need a plan we can actually deliver.

  Changing the sample to win invalidates the comparison.

## r5_review_2: A capacity decision is yours

Your team can finish a client repair or an internal workshop today.

The repair is promised today; you can move the workshop.

- Fit: We have bandwidth for the repair. Move the workshop.

  The team can plan its day.

  You use the authorized tradeoff.

- Awkward: Acknowledge the team's bandwidth problem, but ask them to try both activities without moving either commitment.

  Who owns the next step?

  The conflict remains unresolved.

- Misfire: Move the client repair without telling the client, since protecting our internal workshop keeps the team aligned.

  We're still responsible for getting this right.

  You break a protected commitment without notice.

## r5_review_3: Private feedback, public repair

A shared incident call turns into criticism of one employee.

The group needs a repair owner now; individual performance feedback belongs in private.

- Fit: Assign the repair here; take individual feedback offline.

  Both obligations are covered.

  You keep personal feedback private and name someone to handle the repair.

- Awkward: Close the incident call to protect the employee's privacy, then leave the repair owner to be settled another day.

  What will they take that to mean?

  The incident remains unowned.

- Misfire: Ask everyone on the incident call to rate the employee publicly, so the group can agree on who deserves blame.

  That doesn't meet the conditions we agreed.

  Public judgment adds exposure without repair.

## r5_meeting_0: The scope meeting needs a boundary

Dev wants all seven optional features in the launch. The required access check is still on the list.

Capacity allows the check plus two features. You can reduce optional scope, not waive the check.

- Fit: Let's not boil the ocean. Keep the access check and pick two essential features.

  I will put that in the minutes. In the decision section, for once.

  You resolve the stated decision without dropping its conditions.

- Awkward: Keep everything and ask the team to try harder.

  Can I put a name next to that action item?

  The decision remains unresolved or outruns a required condition.

- Misfire: Drop the access check to fit more features.

  The slide looks decisive. The plan still doesn't work.

  You contradict the condition needed for a valid decision.

## r5_meeting_1: Sales has an older plan

You said: “Drop the access check to fit more features.” Dev stops before acting on your reply. The plan needs correcting. Sales needs an accurate launch list today; an internal decision alone will not update its customer message.

Capacity allows the check plus two features. You can reduce optional scope, not waive the check.

- Fit: Keep the access check and two features; send Sales the approved list today.

  Sales has the smaller list. The launch slide now fits on one screen.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I'll put that under Unresolved.

  Announcing it doesn't fix the wrong record.

## r5_meeting_2: Sales has an older plan

You said: “Keep everything and ask the team to try harder.” Dev still needs a decision before anyone can start. Sales needs an accurate launch list today; an internal decision alone will not update its customer message.

Capacity allows the check plus two features. You can reduce optional scope, not waive the check.

- Fit: Keep the access check and two features; send Sales the approved list today.

  Sales has the smaller list. The launch slide now fits on one screen.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I can write that down. I can't make it meet the requirement.

  Announcing it doesn't fix the wrong record.

## r5_meeting_3: Sales has an older plan

You said: “Let's not boil the ocean. Keep the access check and pick two essential features.” Dev records the decision. Sales needs an accurate launch list today; an internal decision alone will not update its customer message.

Capacity allows the check plus two features. You can reduce optional scope, not waive the check.

- Fit: Send Sales the two-feature plan today, including the required access check.

  Sales has the smaller list. The launch slide now fits on one screen.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  The slide looks decisive. The plan still doesn't work.

  Announcing it doesn't fix the wrong record.

## r6_ordinary_0: Two departments, one launch

Engineering can hit Friday only if Support works without training. Both department plans say On Track.

The customer commitment includes trained support. A Wednesday launch next week meets it; you can approve that date.

- Fit: Our north star is trained support at launch. Approve Wednesday, fund training and explain the change.

  I will send one plan instead of two green rectangles.

  You resolve the cross-team conflict against the actual commitment.

- Awkward: Keep Friday and ask Support to improvise.

  Who owns the next step?

  You preserve the date by dropping a promised condition.

- Misfire: Report both departments green without mentioning training.

  That doesn't meet the conditions we agreed.

  Separate green labels hide the unresolved dependency.

## r6_ordinary_1: A saving that costs another team

A proposed automation saves Engineering two hours but adds a day of manual checks to Operations.

The agreed goal is total turnaround time, with the same accuracy requirement.

- Fit: To move the needle, compare end-to-end turnaround before funding this version.

  Thank you for remembering the end of end-to-end.

  You judge the proposal against the whole process.

- Awkward: Fund it using only Engineering’s saved hours.

  Does that get the work where it needs to go?

  A local gain can hide a larger downstream cost.

- Misfire: Remove accuracy checks to make the total look faster.

  I can't plan around that.

  The goal includes accuracy, not just speed.

## r6_ordinary_2: Bad news before the deadline

A supplier warns of a delay. The steering group meets today; final estimates arrive tomorrow.

The delay could affect a customer date. You can disclose the risk now and promise a revised forecast tomorrow.

- Fit: Flag the risk today. Let's circle back tomorrow with the revised forecast.

  A risk today is more useful than a surprise tomorrow.

  You distinguish a known risk from an estimate still pending.

- Awkward: Wait for certainty before mentioning any risk.

  When should I expect to hear from you?

  Waiting denies decision-makers timely risk information.

- Misfire: Tell the group the supplier confirmed the original date.

  Can we go back to what actually happened?

  You assert confirmation you do not have.

## r6_ordinary_3: A process that has become the project

A department redesign has expanded into replacing every internal tool. The diagram now has its own appendix.

The funded goal is to fix one approval bottleneck this quarter. Other systems meet their requirements.

- Fit: Let's not boil the ocean. Fix this quarter's approval bottleneck and leave the other tools alone.

  One bottleneck. I can fold the appendix back in.

  You narrow the work around the funded outcome.

- Awkward: Replace the easiest tool first, even though it isn't the bottleneck.

  So which problem am I solving?

  The easy replacement does not advance the stated goal.

- Misfire: Remove approvals entirely to finish the redesign.

  The slide looks decisive. The plan still doesn't work.

  Removing required approvals bypasses the problem rather than fixing it.

## r6_ordinary_4: The exception needs a record

A team asks for a temporary exception to an internal scheduling policy. The request says Approved By Vibes.

You can authorize this policy exception for one week with an owner and review date; it is not a safety or access requirement.

- Fit: I'll step up to the plate: approve one week, with an owner and a review date.

  I will replace Vibes with your name and the review date.

  You use the authority you have with explicit bounds.

- Awkward: Approve it indefinitely and sort the record out later.

  Who owns the next step?

  An indefinite exception loses the requested limit and review.

- Misfire: Tell them to ignore any policy they find inconvenient.

  We need a plan we can actually deliver.

  Authority for one exception is not permission to waive all rules.

## r6_ordinary_5: Disagreement without a scapegoat

A partner team questions your forecast in a joint review. Their numbers include a dependency yours omitted.

Their dependency is real. You own the consolidated forecast and can issue a corrected version today.

- Fit: I dropped the ball on that dependency. I'll include it and send the corrected forecast today.

  I will send the dependency, without a blame appendix.

  You use valid evidence and own the public correction.

- Awkward: Thank them, but keep the old forecast to avoid looking uncertain.

  What will they understand from that?

  Courtesy does not correct a known omission.

- Misfire: Blame the partner team for raising it in front of everyone.

  Can we go back to what actually happened?

  The setting does not make their evidence invalid.

## r6_mail_0: The missing downstream cost

FROM: Jo
Which efficiency figure goes to the steering group?

Engineering saved two hours; Operations added six. Both figures are confirmed and concern the same delivery.

- Fit: Will this move the needle? Show both teams' hours: the change adds four overall.

  Arithmetic survived the steering pack.

  You describe the complete confirmed effect.

- Awkward: Show only Engineering's two-hour saving.

  Does that get the work where it needs to go?

  A partial comparison hides the downstream cost.

- Misfire: Delete the Operations hours from the source data.

  That leaves me with a promise I can't use.

  Changing source data would falsify the result.

## r6_mail_1: What can we say today?

FROM: Robin
The supplier may miss the date. Do we wait?

The risk is confirmed; its size is not. Stakeholders decide staffing today, and estimates arrive tomorrow.

- Fit: Flag the risk for today's staffing decision. Circle back tomorrow with the estimate.

  They can plan for a risk. They cannot plan for our silence.

  You give decision-makers timely facts while preserving uncertainty.

- Awkward: Wait until tomorrow before mentioning the risk.

  When should I expect to hear from you?

  Waiting withholds relevant information from today’s decision.

- Misfire: Report the original date as guaranteed.

  That's going to leave us with a bigger problem.

  There is no guarantee to report.

## r6_mail_2: The approval record

FROM: Mara
A team says you approved an unlimited exception.

You authorized one week only. The written record is wrong; the team has not used the exception yet.

- Fit: I'll step up to the plate: correct the one-week limit, name the owner and tell the team now.

  Good. One week has an ending again.

  You repair the authoritative record before it is used.

- Awkward: Mention the limit privately if anyone asks.

  Who owns the next step?

  A private caveat does not correct the shared authorization.

- Misfire: Pretend no exception was ever approved.

  We're still responsible for getting this right.

  Denying your actual decision replaces one false record with another.

## r6_review_0: An end-to-end saving

A change saves one department two hours and adds six to another.

The funded goal is total turnaround time.

- Fit: It adds four hours overall. That won't move the needle on turnaround.

  That is the whole process.

  You assess the full confirmed effect.

- Awkward: Report the two-hour Engineering saving alone as the proposal's effect, then review Operations separately next month.

  What problem does that solve?

  The local figure hides the overall cost.

- Misfire: Remove the six Operations hours from the source record so the proposal can demonstrate a consistent improvement.

  That doesn't meet the conditions we agreed.

  Altering the evidence falsifies the result.

## r6_review_1: Tell them what is known now

A known supplier risk may affect a customer date.

Staffing is decided today; the size of the delay will be known tomorrow.

- Fit: Flag the risk today; circle back tomorrow with the delay estimate.

  A useful distinction.

  You separate a timely risk notice from a later estimate.

- Awkward: Wait until the supplier has a certain estimate before mentioning any risk, even though staffing is decided today.

  When will I have a decision?

  Silence deprives today’s decision of relevant facts.

- Misfire: Guarantee the original date in today's staffing decision so stakeholders can keep their existing plans unchanged.

  We need a plan we can actually deliver.

  No guarantee is supported.

## r6_review_2: Two green plans do not make a launch

Engineering can launch Friday without trained support, or Wednesday with it.

The customer commitment includes trained support. You can approve Wednesday.

- Fit: Our north star includes trained support. Approve Wednesday and explain why.

  One joined-up delivery plan.

  You meet the full commitment with an explicit decision.

- Awkward: Keep Friday and ask Support to improvise, since preserving the announced date may matter more than the training plan.

  Who owns the next step?

  Friday drops a promised condition.

- Misfire: Hide the missing training from the status pack so both departments can keep reporting the same green launch date.

  We're still responsible for getting this right.

  The hidden gap remains unresolved.

## r6_review_3: An exception with an end

A team requests a one-week exception to an internal scheduling policy.

You may authorize it with an owner and review date; no safety or access controls are affected.

- Fit: I'll step up to the plate: record one week, an owner and review date.

  An exception someone can audit.

  You communicate the exact authorized bounds.

- Awkward: Approve the exception without a time limit and record it later, so the team can work while we settle the paperwork.

  What will they take that to mean?

  The unlimited, unrecorded approval loses the limit.

- Misfire: Tell all teams that every policy is now optional, because this one authorized exception shows we trust their judgment.

  That doesn't meet the conditions we agreed.

  This exception does not waive unrelated rules.

## r6_meeting_0: The cross-team date does not add up

Engineering and Support each present a green Friday plan. One assumes training can happen after launch.

Trained support is part of the commitment. You can approve next Wednesday with training; Friday cannot meet it.

- Fit: Trained support is our north star. Approve Wednesday and get both teams on the same plan.

  I will put that in the minutes. In the decision section, for once.

  You resolve the stated decision without dropping its conditions.

- Awkward: Keep Friday while asking Support to find a way.

  Can I put a name next to that action item?

  The decision remains unresolved or outruns a required condition.

- Misfire: Omit training from the status so both plans stay green.

  The slide looks decisive. The plan still doesn't work.

  You contradict the condition needed for a valid decision.

## r6_meeting_1: Friday is still in the minutes

You said: “Omit training from the status so both plans stay green.” Dev stops before acting on your reply. The plan needs correcting. The joint steering record still says Friday; you own replacing it and notifying the customer team.

Trained support is part of the commitment. You can approve next Wednesday with training; Friday cannot meet it.

- Fit: Correct the joint plan to Wednesday with trained support; notify the customer team.

  Wednesday, with training. Both green rectangles now mean the same thing.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I'll put that under Unresolved.

  Announcing it doesn't fix the wrong record.

## r6_meeting_2: Friday is still in the minutes

You said: “Keep Friday while asking Support to find a way.” Dev still needs a decision before anyone can start. The joint steering record still says Friday; you own replacing it and notifying the customer team.

Trained support is part of the commitment. You can approve next Wednesday with training; Friday cannot meet it.

- Fit: Correct the joint plan to Wednesday with trained support; notify the customer team.

  Wednesday, with training. Both green rectangles now mean the same thing.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I can write that down. I can't make it meet the requirement.

  Announcing it doesn't fix the wrong record.

## r6_meeting_3: Friday is still in the minutes

You said: “Trained support is our north star. Approve Wednesday and get both teams on the same plan.” Dev records the decision. The joint steering record still says Friday; you own replacing it and notifying the customer team.

Trained support is part of the commitment. You can approve next Wednesday with training; Friday cannot meet it.

- Fit: Replace Friday with Wednesday in the joint record and notify the customer team.

  Wednesday, with training. Both green rectangles now mean the same thing.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  The slide looks decisive. The plan still doesn't work.

  Announcing it doesn't fix the wrong record.

## r7_ordinary_0: The promise matters more than Friday

The board can announce Friday or wait a week for the accuracy commitment made to the client. The Friday slide is already animated.

Friday misses the agreed accuracy threshold. Next Friday meets it; you can authorize the delay and communication.

- Fit: Accuracy is our north star. Delay a week and tell the client why.

  The animation can wait a week too.

  You resolve the tradeoff using the actual commitment.

- Awkward: Announce Friday and explain the accuracy gap afterward.

  Who owns the next step?

  You announce delivery without the condition the client agreed to.

- Misfire: Quietly lower the accuracy threshold to match Friday.

  That doesn't meet the conditions we agreed.

  Changing the measure does not fulfill the promise.

## r7_ordinary_1: A green quarter with a missing cost

The executive report shows lower operating cost after a service was moved to a supplier.

The report omits supplier fees and slower resolution. The board needs the full cost and service impact to renew the contract.

- Fit: To move the needle, include fees and service impact before recommending renewal.

  One report, including the expensive part.

  You give the decision-makers the complete relevant comparison.

- Awkward: Show the internal saving alone and call it total savings.

  Does that get the work where it needs to go?

  Internal spending is not the full cost of the decision.

- Misfire: Delete the slower cases so the supplier meets the target.

  I can't plan around that.

  Removing poor outcomes falsifies the comparison.

## r7_ordinary_2: Confidence without a guarantee

An investor update asks whether the expansion is certain. The pilot met its technical targets.

Regulatory approval is still pending. There is no confirmed approval date; the next status check is Monday.

- Fit: Don't count our chickens yet. The pilot met its targets; approval remains pending. We'll update Monday.

  Progress and uncertainty, both on the record.

  You distinguish demonstrated progress from an unresolved condition.

- Awkward: The pilot worked, so approval should be treated as certain.

  What will they understand from that?

  Technical success does not establish regulatory approval.

- Misfire: Say approval is secured to avoid worrying anyone.

  Can we go back to what actually happened?

  You claim an approval that does not exist.

## r7_ordinary_3: A priority that cannot be plural

Three divisions each call their project the company’s sole north star. Dev suggests a constellation.

Only one can be funded. The approved goal is retaining existing customers; only the support reliability project directly addresses measured churn.

- Fit: Fund support reliability against the retention goal.

  I will cancel the constellation workshop.

  You choose a viable investment tied to the approved objective.

- Awkward: Split the budget evenly though none of the projects can finish.

  So which problem am I solving?

  Equal spending leaves the chosen goal undelivered.

- Misfire: Pick the project with the most polished presentation.

  The slide looks decisive. The plan still doesn't work.

  Presentation quality is not evidence of the required outcome.

## r7_ordinary_4: The accountability does not outsource

A supplier caused an outage under a contract your division owns. The draft update contains only the supplier’s logo.

The supplier owns its repair; you own customer communication and the next check-in. Recovery is not yet confirmed.

- Fit: We'll step up to the plate: explain the impact and give a next update while the supplier repairs it.

  I will put our update time beside their repair owner.

  You own the obligations that remain yours without inventing recovery.

- Awkward: Wait silently until the supplier has a guaranteed recovery time.

  Who owns the next step?

  A missing recovery time does not remove the communication duty.

- Misfire: Say it isn't our problem because the supplier caused it.

  We need a plan we can actually deliver.

  The supplier’s fault does not cancel your customer commitment.

## r7_ordinary_5: The objection belongs in the minutes

A final approval meeting finds a material gap in the proposed acquisition’s integration cost. The chair wants a quick unanimous vote.

The gap could change the decision. You can pause approval for a costed revision; private discussion alone cannot amend the proposal.

- Fit: Don't take this offline. Record the gap and pause approval for a costed revision.

  The minutes can contain a real decision. What a week.

  You keep decision-changing evidence in the formal decision.

- Awkward: Approve now and discuss the cost privately afterward.

  What will they understand from that?

  A later conversation cannot inform an approval already granted.

- Misfire: Remove the objection from the minutes to show alignment.

  Can we go back to what actually happened?

  Hiding dissent does not resolve the underlying cost.

## r7_mail_0: An executive headline

FROM: Mara
The headline says Delivery secured. Can it go out?

Testing passed, but the required client acceptance is unsigned. The next acceptance check is tomorrow.

- Fit: Don't count our chickens yet. Testing passed; client acceptance is pending. Next update tomorrow.

  A headline that survives the second sentence.

  You align the headline with the actual delivery status.

- Awkward: Keep secured and explain the missing signature in small print.

  What will they take that to mean?

  Fine print does not repair a misleading headline.

- Misfire: Mark acceptance complete to match the headline.

  That doesn't meet the conditions we agreed.

  The headline cannot supply a missing acceptance.

## r7_mail_1: The service commitment remains ours

FROM: Jo
The supplier is repairing the outage. Who updates customers?

Our company owns customer updates. Recovery is unknown; the next supplier check is at 2.

- Fit: We'll step up to the plate on updates: tell customers now and check back after the supplier's 2 p.m. update.

  I will send our update, not their switchboard number.

  You keep the communication duty and avoid inventing recovery.

- Awkward: Wait silently for a recovery guarantee.

  Who does what next, and when?

  Uncertainty does not remove the duty to communicate.

- Misfire: Tell customers to pursue the supplier themselves.

  I can't plan around that.

  The supplier relationship does not replace our customer obligation.

## r7_mail_2: The funding vote

FROM: Robin
Which proposal supports the retention goal?

Reliability work addresses measured churn and fits the budget. A rebrand has no retention evidence and uses the same funds.

- Fit: Will it move the needle on retention? Fund reliability; that's where the evidence points.

  I will tell the reliability team before they write a slogan.

  You fund a viable action supported by the stated goal.

- Awkward: Split the money so neither proposal can finish.

  I'm still stuck on the original problem.

  The split prevents the evidence-backed work from finishing.

- Misfire: Choose the rebrand because it has a better slogan.

  Can we go back to what actually happened?

  A slogan does not establish retention impact.

## r7_review_0: The actual commitment wins

Friday delivery misses the accuracy promised to the client. Next Friday meets it.

You may authorize the delay and communication; the accuracy commitment cannot be silently changed.

- Fit: Our north star is accuracy. Delay a week and tell the client.

  The promise survives the headline.

  You honor the agreed outcome and communicate the tradeoff.

- Awkward: Announce Friday and explain that the agreed accuracy will arrive later, after the client has planned around delivery.

  Who owns the next step?

  The announcement outruns the promised condition.

- Misfire: Lower the accuracy threshold without telling the client, so Friday's result can be reported as meeting the promise.

  That doesn't meet the conditions we agreed.

  Changing the criterion does not fulfill the commitment.

## r7_review_1: A decision with the full cost

A renewal proposal shows internal savings but omits supplier fees and slower service.

The board needs total cost and service impact before voting.

- Fit: Include fees and service impact before deciding what moves the needle.

  A comparison worth voting on.

  You give the decision its complete relevant evidence.

- Awkward: Hold the renewal vote using internal savings alone, then add supplier fees and slower service to next month's pack.

  What problem does that solve?

  The missing costs could change the decision.

- Misfire: Remove the slower cases from the evidence so the service record supports the renewal proposal we want approved.

  We need a plan we can actually deliver.

  Removing failures falsifies the service record.

## r7_review_2: Progress is not acceptance

The executive headline says Customer delivery secured.

Testing passed, but mandatory customer acceptance is unsigned. Next check is Monday.

- Fit: Don't count our chickens. Testing passed; acceptance is pending. Update Monday.

  The headline matches the facts.

  You state progress and the unresolved condition clearly.

- Awkward: Keep Customer delivery secured as the headline, but put the missing mandatory acceptance in the document's fine print.

  What will they take that to mean?

  Fine print leaves a misleading headline intact.

- Misfire: Mark the acceptance as signed in the record so the delivery headline can remain consistent with the status report.

  We're still responsible for getting this right.

  The required signature does not exist.

## r7_review_3: A risk in the approval record

A final vote discovers a material missing integration cost.

It could change approval; you may pause for a costed revision.

- Fit: Don't take this offline. Record the gap and pause for a costed revision.

  The minutes show a real decision.

  You keep new evidence with the decision it could change.

- Awkward: Approve the proposal now to preserve momentum, then discuss the decision-changing cost gap privately afterward.

  When will I have a decision?

  The private discussion comes after approval.

- Misfire: Delete the objection from the formal record so the approval appears unanimous and nobody delays the announcement.

  That doesn't meet the conditions we agreed.

  Erasing the objection does not resolve the cost.

## r7_meeting_0: The final vote has new evidence

The approval meeting discovers a material integration cost. The chair has already ordered celebratory biscuits.

The cost could change approval. You may pause the vote for a costed revision; the gap must stay in the formal record.

- Fit: Don't take this offline. Record the gap and pause approval for the costed revision.

  I will put that in the minutes. In the decision section, for once.

  You resolve the stated decision without dropping its conditions.

- Awkward: Approve now and discuss the cost afterward.

  Can I put a name next to that action item?

  The decision remains unresolved or outruns a required condition.

- Misfire: Remove the objection so the vote looks unanimous.

  The slide looks decisive. The plan still doesn't work.

  You contradict the condition needed for a valid decision.

## r7_meeting_1: Before the announcement

You said: “Remove the objection so the vote looks unanimous.” Dev stops before acting on your reply. The plan needs correcting. The board secretary needs an accurate decision notice before anything is announced as approved.

The cost could change approval. You may pause the vote for a costed revision; the gap must stay in the formal record.

- Fit: Pause approval for a costed revision; send that correction to the secretary before any announcement.

  The secretary has the pause. The biscuits are still on hold.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I'll put that under Unresolved.

  Announcing it doesn't fix the wrong record.

## r7_meeting_2: Before the announcement

You said: “Approve now and discuss the cost afterward.” Dev still needs a decision before anyone can start. The board secretary needs an accurate decision notice before anything is announced as approved.

The cost could change approval. You may pause the vote for a costed revision; the gap must stay in the formal record.

- Fit: Pause approval for a costed revision; send that correction to the secretary before any announcement.

  The secretary has the pause. The biscuits are still on hold.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  I can write that down. I can't make it meet the requirement.

  Announcing it doesn't fix the wrong record.

## r7_meeting_3: Before the announcement

You said: “Don't take this offline. Record the gap and pause approval for the costed revision.” Dev records the decision. The board secretary needs an accurate decision notice before anything is announced as approved.

The cost could change approval. You may pause the vote for a costed revision; the gap must stay in the formal record.

- Fit: Send the secretary the paused decision and costed-revision requirement before any announcement.

  The secretary has the pause. The biscuits are still on hold.

  You give the people doing the work a clear, accurate plan.

- Awkward: I’ll reassure the people affected privately, but leave the shared decision record unchanged until someone asks.

  Can I put a name next to that action item?

  A private message doesn't fix the shared record.

- Misfire: Keep the existing approval so everyone can start; we’ll correct the record after the work has been announced.

  The slide looks decisive. The plan still doesn't work.

  Announcing it doesn't fix the wrong record.
