# Gates: SWOT Challenger 2.0.0, rebuilt on Vici 2.0

OWNS: **

Scope: SWOT Challenger rebuilt as a Vici 2.0 exhibit at ViciDesign bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235, with its case, both languages, live run, report and Prototype Ideator handoff unchanged, merged and live.

Every check runs from the repository root with ViciDesign at the pinned commit in ../ViciDesign and the Prototype Ideator in ../PrototypeIdeator (history/gates.mjs says where it looks). Run: node <unlazy>/scripts/gate-check.mjs --reverify history/GATES.md

- [ ] G1: vici/ holds the pinned commit's dist/ and assets/ byte for byte, and nothing of 1.x
  CHECK: node history/gates.mjs vici
  EXPECT: GATE vici OK
  EVIDENCE: pending

- [ ] G2: Vici's page check passes on every HTML file (no 1.x name, guide, byline, writing, AI notice, exhibits, counts, short forms, panels, no auto-advance, storage, policy, live dialog)
  CHECK: node history/gates.mjs page
  EXPECT: GATE page OK
  EVIDENCE: pending

- [ ] G3: the guide's browser test passes
  CHECK: node history/gates.mjs guide
  EXPECT: GATE guide OK
  EVIDENCE: pending

- [ ] G4: the Node.js suites pass with Vici's checks and the Ideator's reader required, none skipped or deleted
  CHECK: node history/gates.mjs node-suites
  EXPECT: GATE node-suites OK
  EVIDENCE: pending

- [ ] G5: the browser suites pass (Vici on the rendered page, smoke, presenter, layout, keyboard and motion, nothing round, live run, report)
  CHECK: node history/gates.mjs browser-suites
  EXPECT: GATE browser-suites OK
  EVIDENCE: pending

- [ ] G6: no test suite of main is deleted or skipped on this branch
  CHECK: node history/gates.mjs no-test-lost
  EXPECT: GATE no-test-lost OK
  EVIDENCE: pending

- [ ] G7: nothing moves on by itself: on every step of every scenario, in both languages, 30 s without input leave the step and its title unchanged and show no countdown; a planted timer is caught
  CHECK: node history/gates.mjs idle
  EXPECT: GATE idle OK
  EVIDENCE: pending

- [ ] G8: every step's first view at 1280 x 720 is an exhibit: band with SIMULATION or LIVE and the stepper, h1 claim with its mark, 2 to 4 key figures top right, numbered exhibits with a source, the decision bar, the byline in the foot; the rendered page passes Vici's exhibit, count, panel, framework, byline and writing checks
  CHECK: node history/gates.mjs exhibit
  EXPECT: GATE exhibit OK
  EVIDENCE: pending

- [ ] G9: the page icon (favicon, band, loading screen) is the website card's icon, scale
  CHECK: node history/gates.mjs icon
  EXPECT: GATE icon OK
  EVIDENCE: pending

- [ ] G10: the case is unchanged: engine golden cases, the three scenarios' figures and every handoff file read by the Prototype Ideator's reader
  CHECK: node history/gates.mjs case
  EXPECT: GATE case OK
  EVIDENCE: pending

- [ ] G11: README, DESIGN.md and DEMO_SCRIPT.md describe the version js/config.js names (2.0.0, then 2.0.1) and the exhibit, with no Play, autoplay or countdown left in them
  CHECK: node history/gates.mjs docs
  EXPECT: GATE docs OK
  EVIDENCE: pending

- [ ] G12: screenshots at 1920 x 1080, 1280 x 720 and 375 px, light and dark, of every step exist for the pull request
  CHECK: node history/gates.mjs shots
  EXPECT: GATE shots OK
  EVIDENCE: pending

- [ ] G13: the review skills from the project instructions ran and their findings are fixed (impeccable audit and critique, unslop, accessibility review, heuristics, refactoring-ui, design audit, cold look, code review); findings in history/REVIEW-2.0.md
  EVIDENCE: pending

- [ ] G14: the partner review verdict is "ready" with an empty fix list, in history/REVIEW-2.0.md
  EVIDENCE: pending

- [ ] G15: every CI check on the pull request is green
  EVIDENCE: pending

- [ ] G16: merged, and the live address serves version 2.0.0 with the live-site workflow passing
  EVIDENCE: pending

## 2.0.1: key figures by step (Victor's choice, 8 December 2026)

- [ ] G17: on Start, Challenge, Assess and Strategise each tile shows its figure only from the step whose agent produces it, Strategise previews the ticked strategies, in all three scenarios and both languages
  CHECK: node tests/presenter.mjs
  EXPECT: TILES OK
  EVIDENCE: pending

- [ ] G18: the header keeps its height from Start to Summary at every size, theme and language with the waiting tiles
  CHECK: node tests/layout.mjs
  EXPECT: LAYOUT OK
  EVIDENCE: pending

- [ ] G19: merged, CI green, and the live-site workflow passes on the merge commit with version 2.0.1
  EVIDENCE: pending
