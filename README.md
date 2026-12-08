# SWOT Challenger

Strengths, weaknesses, opportunities and threats, put to the test.

A browser tool for SWOT analyses. A person names a company and enters what they know of its SWOT. AI agents complete it, challenge every item, put a figure on what is wrong or missing and turn it into strategies. The result downloads as a report.

It is published at https://victorpflueger.github.io/SWOT-challenger/, as one of four tools made as a set: the Business Model Canvas, SWOT and PESTEL challengers and the Prototype Ideator, which turns their reports into prototype ideas.

## What version 2.0.1 holds

Three fictional companies show a recorded run with no key or cost, and Run it live puts the same agents to work on your own company with your Claude API key. Both run six steps in English and German: Start, Complete, Challenge, Assess (factor tables and IE matrix after Fred R. David), Strategise (the TOWS matrix after Heinz Weihrich, where you choose) and Summary, which ends in the report.

Version 2.0.0 rebuilds the page on Vici 2.0 as an exhibit: a claim with each step's figure, the key figures, numbered exhibits with their sources and one action. Nothing moves on by itself. The case, its figures, the live run and the report are those of 1.0.1. Since 2.0.1 each key figure appears at its step.

The key figures: at stake a year, items challenged, response to the market and the run's cost; How it works explains each. Underneath: the engine and 115 sector KPIs in both languages.

## The report

Code assembles it from the run: eight sections on A4. Open the report offers Save as PDF (every page carries the footer with the page number, which Firefox and Safari leave out), an HTML file that loads nothing, and the file for the Prototype Ideator (JSON). Files are named `swot-challenger-<company>-<YYYY-MM-DD>-<lang>`.

## A live run

Run it live opens Start as a form for the company and its SWOT. Start the agents opens the dialog: your key, the setting (Fast and Balanced on Haiku 5.5, Thorough on Sonnet 5.5), research (off by default), a budget cap from €0.05 to €3, and an estimate: about half a cent on Balanced.

The run waits for you twice: to check the Completer's items and to choose the strategies. Code checks every answer and starts no request that could pass your cap.

It sends what you enter only to api.anthropic.com, under your own key, and keeps nothing: the key lives in one variable of this tab's memory, never in storage, a cookie, the address or a download. The browser remembers only your theme and language.

Public information only: never enter confidential, personal or otherwise protected data. Before a run the page looks for API keys, e-mail addresses, phone numbers, account numbers and labels such as "confidential".

## What is real and what is simulated

The three companies and their own figures are fictional; the facts their agents cite are real, and DATA_SOURCES.md dates each. Euro ranges, weights and ratings are AI estimates, structured judgements rather than measurements. Code computes every score and total.

## Run it

Serve the folder with any static server, for example `python3 -m http.server`, and open http://localhost:8000. There is no build step.

## Tests

`node tests/run-all.mjs` runs every suite, and `tests/README.md` says what each proves; none calls the real API. TECH_NOTES.md records the facts and decisions the code rests on, with their dates; DESIGN.md, DEMO_SCRIPT.md and REVIEW.md cover the design, the demo and what was reused, and `history/` holds the 2.0 rebuild's gates and review.

## Author

Built by [Victor Pflüger](https://www.linkedin.com/in/victorpflueger) · [victorpflueger.github.io/VIP](https://victorpflueger.github.io/VIP/index.html)
