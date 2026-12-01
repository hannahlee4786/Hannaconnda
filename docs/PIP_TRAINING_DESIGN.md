# Pip: the extra desk

Pip is an agent intern at Synergia. The player reviews Pip's work and chooses where to spend training tokens before the next assignment.

## Design contract

Inherit the existing office workstation: bundled Pixelify type, sage framing, warm paper, square beveled controls and hard pixel edges. Body copy uses the game's 16–17px rhythm, with 20–25px skill and section titles. Gold marks spendable training tokens; green marks training already purchased. A personnel header and small robot companions are the signature. The approved 32×32 silhouettes give Pip, Ada and Ren distinct identities. The restrained counterpoint is a speech bubble inside the otherwise straight workstation grid.

The dominant composition is a single reading order: intern, crew status and recorded replay, assignment or job report, primary action, training record. Desktop skill rows align names, levels and spending controls. At 520px and below, each row keeps its description on the left and stacks its level and button on the right. Reports become one column. All controls retain 44px targets, keyboard access and the enclosing dialog's focus trap. Working motion uses stepped movement and respects reduced motion.

## Behavior contract

- New interns start at zero in Efficiency, Research, Communication, Accuracy and Delivery. Existing saves retain their earned training and legacy lessons.
- Each fully correct office reply earns one token. Partial and incorrect replies earn none. Repeated or stale replies cannot earn tokens.
- One token buys one level in a chosen skill, up to three. The next level's concrete benefit is visible before purchase. Players may split tokens across skills or save them.
- A job snapshots Pip's current levels. Training after review changes the next job, never the report already received.
- The report shows the original check count, individual work outcomes, successful checks and all skill categories with failures. The full action log and receipts remain under More.
- Finishing a reviewed job adds career readiness, with Jules's corrections clearly distinguished from Pip's original work. Pip jobs do not award training tokens.
- Pending requests block training. Stop preserves the wallet. Failed live requests can recover through the visible guided-example control, which makes no AI request.
- Pip waits during another activity instead of offering controls the career reducer would reject.
- Training buys in-game instructions, checklists and tools. It does not retrain model weights or guarantee correct live output.

## Copy and asset provenance

Names Pip, Jules, Robin, Synergia, existing action labels and the five approved skill names are retained. New text describes actions and consequences in the game's plain office voice. The robots are original native vector artwork; the bundled font, original cast and office backgrounds are reused without remote acquisition.

## Validation

See the completion report in `docs/verification/PIP_TRAINING.md` for the commands and tested boundaries.

## Approved robot direction

The approved family uses three different original silhouettes: Pip is the antenna bot, Ada the square terminal, and Ren the narrow capsule. Shared casing, palette and pixel grid provide cohesion; props do not substitute for a distinct shape. Each remains small beside the task.

Animation follows evidence. Pending live requests use a thinking pose. Validated actions may be replayed, with only the assigned actor working and other actors waiting. Research, work, communication, delivery, failed checks, and upgrades have separate states. A clean result may celebrate; a corrected result retains its original mistakes. App and operating-system reduced-motion settings suppress all sprite animation. See `docs/verification/PIP_TRAINING.md` for the demo route and validation.
