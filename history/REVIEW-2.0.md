# Reviews of the 2.0.0 rebuild

The rebuild of SWOT Challenger on Vici 2.0 (ViciDesign `bc5a0e6`) went through the review lenses the project instructions name, in December 2026. Each ran as a separate reviewer on the screenshots in `history/shots/` and the code, without changing files. This file records what each found and what was done with it. "Declined" names the reason.

## Partner review, round 1: not ready

Six fixes:

1. The TOWS cells showed codes in chips that ran over: the cells now carry the full name with the code, "Strengths and opportunities (SO)". Fixed.
2. "With this choice" fell below the fold at 1280 × 720: the strip now sits above the matrix and is compact. Fixed.
3. The key figures show the run's result from the first step: kept for now as 1.x had it ("answer first"); see the open question below.
4. Charts were cut at 1280 × 720: lower rows, the duplicate captions hidden. Fixed.
5. The right exhibit's lists run past the fold: they scroll as in 1.x; the AI items were compacted. Fixed with round 2's scroll cue.
6. A caption ran into its label: fixed.

## Partner review, round 2: not ready

Six fixes, all made:

1. At 375 px the factor tables made the Assess screen scroll sideways: the tables now shrink to the screen.
2. Assess at 1280 × 720 showed no euro per issue above the fold: "What each issue costs a year" now comes first on a laptop.
3. A line sliced by the panel's edge: a panel with more below now fades out at its foot (`data-more`), so its last line never reads as the end.
4. The risk matrix had no key for its numbered markers and its legend was cut: on a laptop the numbered issues stand beside the chart and the full legend under it.
5. At 1920 × 1080 the Live card's button was clipped on Start: the company card is set smaller on wide screens and the agents run in three columns.
6. At 1280 × 720 the five agents broke off after two: they come first, in two columns.

Minor: the Strategist's line on AI estimates is back on the decision screen at 1280 × 720.

## Partner review, round 3: not ready

After the review skills' fixes (below), two fixes, both on a phone: the action bar, kept at the foot of the screen since the heuristics review, covered the exhibit's heading on Assess, Strategise and Summary. On a phone the bar is now one row, Back and the action, 57 px high. Nothing blocked at 1280 × 720 or 1920 × 1080. Minor, not done: two-line rows for challenged items at 1280 × 720 (items open on a click, as in 1.x), the IE cell's numeral on the decision strip, the lopsided TOWS grid with a single card in one cell, the dark risk matrix's low and medium cells (Vici's colours).

## Partner review, round 4: not ready

Four fixes, all made: on Assess at 1280 × 720 a line under the costs takes the viewer to both scores and the IE matrix; on Start the company comes first again, in fewer lines (the lead already says it is fictional with real facts around it); on a phone the key figures stand two to a row as Vici sets them, without a stagger; Start again and the next company sit in one row with a gap. Minor, not done: a headline on Assess that says more than the figure beside it, the TOWS column labels at 1280 × 720, the empty band under the TOWS matrix at 1920 × 1080, the subtitle under every claim (Vici's rule), the attention ring only on a waiting action (Vici's cue).

## Partner review, round 5: ready

Verdict "ready", fix list empty, on the screenshots in `history/shots/` after round 4's fixes. The reviewer was told to leave out the open question below. Minor, not done: a stronger cue to the IE matrix on Assess at 1280 × 720, hyphenated item names in the 375 px factor tables, the dark IE zones' contrast, the SO lane at 1920 × 1080, one sentence from the presenter on "upside" and "left".

## Code review (code-review skill, medium)

No bug in the core flow. Fixed: the panel fade now also follows late fonts (a ResizeObserver), the risk key lights the chosen issue's row, the German lead names no device, dead code from Play removed, the address's counting from 0 is written in DEMO_SCRIPT.md, and the claims about entered items have a singular form. Declined: making the address count from 1 (links shared since 1.x would open the wrong step); hiding only the chart titles on a laptop (the key now carries the scale).

## Accessibility review (design:accessibility-review, WCAG 2.2 AA)

Fixed: source links are inline, so a short form's words inside them read in order (1.3.2); pressing an issue keeps the focus on it (2.4.3); on a phone the claim scrolls into view with the focus (2.4.7); the live run's ticking seconds are no longer read out (4.1.3); a live run's own steps no longer move the focus (3.2.1); the company picker opens a choice made with the arrow keys on Enter or on leaving it (3.2.2); key figures stack on a phone so nothing collides (1.4.10). Not fixed, minor: the add fields' placeholder labels, "Name" not marked required, an empty edit restoring the AI's text silently, the language of a live run's text after a switch, a heading level skipped in the SWOT exhibit, the title read twice, label-in-name on EN | DE, disabled controls with reasons only in a title, the SIMULATION tag as a focus stop. Four items are Vici's (see For Vici in the pull request).

## Usability heuristics and Refactoring UI (ux-design skills)

Heuristics score 6 of 10 before the fixes. Fixed: the step's action stays at the foot of the screen on a phone; "1 item added" instead of "factor"; "Open the report" says what the bar's action does; the decision's lead keeps a readable width; the scroll cue. Declined: renaming "Response to the market" (the method's name for the EFE score, explained in How it works and the Method dialog); dropping the IE cell's Roman numerals (they are the matrix's own labels); the cost note's wording (Vici's guide rule asks for "live run" and "€0").

## Unslop

Light at most, no blockers. Declined: fewer AI marks (Vici's rule marks every AI figure and item); spacing on a 4 px grid throughout app.css (a refactor without a visible defect at the tested sizes). The fade and the TOWS headings are covered above.

## Impeccable audit and critique

Audit 16 of 20, critique 29 of 40. Fixed: the phone's action and key figures, the scroll cue, the report action's name, the scroll region reachable by keyboard. Declined: a larger claim at 1280 × 720 (the decision needs the height; tested by the layout suite), modulepreload and lazy report.css (no measured cost).

## Cold look (ux-design:steve-jobs-design-review)

Verdict not done, 7 of 10. Fixed: the garbled source citation, the agents numbered as the stepper numbers them, the report action's name. Declined: the subtitle under every claim (Vici's rule: one sentence under the header says what the tool does); the duplicate Run it live on Start (the live card explains the mode, the foot's button is the page's constant way in); the attention ring on the waiting action (Vici's vc-attention cue). The key figures from the first step and on the decision are the open question below.

## Design audit (genjutsu:design-audit)

Its static script and checklist found nothing material: no layout animation, no perpetual motion, reduced motion handled, no AI-default patterns. Four minor findings, all fixed: the panel's fade no longer greys the last line on a phone, where the page scrolls instead; the TOWS cells sit on a lighter ground, so the kind tags show as chips in both themes; "on 5 of 6 issues" no longer breaks inside the count; the Assess lead no longer repeats the note on AI estimates under the IE matrix. For Vici: the neutral tag's background equals the sunken surface in light.

## Open question

The key figures from the first step (raised by the partner reviews, the heuristics, impeccable, unslop and the cold look) change what the prototype shows, so they are Victor's call. 2.0.0 keeps 1.x's "answer first"; if Victor chooses to reveal them step by step, that follows as its own change.

Resolved 8 December 2026: Victor chose "Reveal each at its step". Version 2.0.1 does that (TECH_NOTES.md, section 16).

## 2.0.1: key figures by step

Partner review, round 1: not ready, four fixes, all made. After Adopt, a changed choice kept the adopted figures while the panel went back to undecided; the tiles now use the panel's `sameChoice` test. Going back from the Summary showed the decision on Assess and Challenge; the decided figures now show only from Strategise on. The German guide said "bepreist" where the script says "beziffert"; both say "beziffert". On a phone the hidden figure under "…" pushed the stake's note a line lower; phones drop it. `tests/presenter.mjs` checks the first two in all three scenarios and both languages.

Partner review, round 2: ready, empty fix list. It checked all four fixes in the browser at 1280 and 375 px.
