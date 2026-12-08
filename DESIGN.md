# Design

Version 2.0.1. Built on Vici 2.0, Victor's design system, copied unchanged into `vici/` at the commit [vici/README.md](vici/README.md) names. Vici's rules win unless this file says otherwise and why.

## Who it is for

A consulting partner shows the tool to a customer, often on a projector, and a stranger tries it alone. So the page is read from across a room: one screen, plain words, the SWOT in the middle and one thing to press.

## The screen

One screen with no page scroll, from 1280 × 720 to 1920 × 1080, laid out as Vici 2.0's exhibit; `tests/layout.mjs` measures every step at four sizes, in both themes and languages. Below 1000 px wide the page flows.

- The band: the scale icon and the name, the SIMULATION tag (LIVE in a live run), the six steps, How it works, Method, EN and DE and the theme switch.
- The head: the claim, one sentence per step whose figure sits under the highlighter ("The challenge questions 6 of 14 items"), and the four key figures to its right.
- The body: two numbered exhibits with source lines, the SWOT (internal above external) and the step's evidence. At the decision the strategies take the whole width.
- The Your turn bar with Back and the one primary action, then the foot: the byline, the fictional company and Run it live.

A large screen shows each item whole; on a laptop an item shows one line until clicked, so every field shows all its items at 1280 × 720.

Nothing moves on by itself: every step waits for a click, a key or a clicker, and `tests/presenter.mjs` leaves each step alone for 30 seconds and finds it unchanged. The step's action may draw the eye, never press itself.

Targets are at least 24 px, primary actions 40 px. The keyboard alone runs the simulation and a live run, with Vici's focus ring on every stop (`tests/access.mjs`); with reduced motion only Vici's spinner moves.

## Colour

Vici's tokens only. Merlot marks the person: the active language, your turn, the one primary action. Blue, Vici 2.0's info colour, marks the AI: what it wrote or estimated, and the notice "You are interacting with an AI system" beside every control that starts a live run. Red marks an item challenged and green an item addressed, each with a mark and a word; ink is everything else. Every pair meets 4.5:1 for text and 3:1 for marks (`tests/tokens.mjs`); where tones sit close for colour-blind eyes, marks and words tell the states apart. Corners are square (`tests/corners.mjs`).

## Words and languages

British English and German with the formal Sie, plain words, short sentences; `tests/vici.mjs` runs Vici's page checks on every step and scenario. A short form gets its words in brackets where a step first shows it (`js/glossary.js`). The switch changes every text without a reload.

## The figures

Four key figures, each explained in How it works: At stake a year, Items challenged, Response to the market and Session cost. Each appears at the step that produces it, as in a live run; until then "…" and the agent it waits for (Victor, 8 December 2026). Strategise previews the ticked strategies. A sum over part of the issues says so ("on 5 of 6 issues"), and the simulation's cost says it is a live run's estimate and that this replay costs €0. The decision moves three of them, the old value struck through beside the new one. Code computes every figure; an AI estimate says so and what it rests on.

## The report

Eight sections on A4, assembled by code on Vici's report pattern; printed, every page carries the footer with the tool, its address, "Built by Victor Pflüger" and the page number. The HTML file loads nothing; the JSON file feeds the Prototype Ideator.

## What stayed and what went

The plan's design review (PLAN.md, section 16) cut eleven things, from the console to uploads, and kept "Save run as simulation" as a quiet link; `tests/lean.mjs` keeps the cuts out. Version 2.0.0 also took out the walk that moved on by itself, the hexagons and the lilac AI colour of Vici 1.x.
