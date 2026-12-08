// The presenter (Vici 2.0's exhibit and "Presenting step by step"): the band with the run's six steps, the
// claim with its figure under the highlighter and the four key figures, two numbered exhibits (the SWOT on
// the left, the step's evidence on the right), the decision bar with Back and the step's one primary action,
// and the byline in the foot. A scenario's run is recorded, so every step shows at once and every figure is
// known from the first screen. Nothing moves on by itself: a step opens only by a click, a key or a clicker
// (the arrow keys, PageDown and PageUp), and the primary action names where it leads. The address follows the
// presenter (?scenario=s2&step=4), and a link to a later step runs the run up to it, along the agents'
// recorded choice. Nothing is stored: the run lives in this tab's memory only.
// A live run (js/live.js) uses the same presenter: LIVE replaces SIMULATION, the scenario picker gives way
// to "Back to the simulation" and Clear everything, the agents set the pace, and the address carries
// nothing of what the person entered.

import { getLang, setLang, onLang, t } from "./i18n/index.js";
import { SCENARIOS } from "../data/scenarios/index.js";
import { STEP, LAST_STEP, scenarioIdFrom, loadScenario, createRun, addressed, challengedAddressed, sameChoice } from "./simulation.js";
import { figuresFor, factsFor } from "./scenario.js";
import { createTiles, tileTexts } from "./tiles.js";
import { createReportView } from "./report_view.js";
import { gridNodes, legendNodes } from "./grid.js";
import { storyFor } from "./panels.js";
import { estimateRun } from "./estimate.js";
import { renderMethod } from "./method.js";
import { h, fill, icon } from "./dom.js";
import { expandShortForms } from "./glossary.js";
import { money, score, zoneName, sessionCost } from "./format.js";
import { APP, PRESETS } from "./config.js";
import { createLive } from "./live.js";
import { itemsChallenged } from "./engine.js";

const STEP_KEYS = ["start", "complete", "challenge", "assess", "strategise", "summary"];
/** A scenario older than this asks to be checked against its sources (PLAN.md, 5.5). */
const STALE_DAYS = 90;
/** Where only the way on is left, the step's action draws the eye after this long without a click, a key or a scroll. */
const QUIET_MS = 6000;

/** Starts the page: the language switch, the steps, the first scenario. */
export async function start() {
  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const els = {
    workspace: $("main"), grid: $("grid"), legend: $("legend"), swotTitle: $("swot-title"),
    title: $("step-title"), lead: $("step-lead"), body: $("step-body"), bar: $("step-bar"), scroll: $("story-scroll"),
    swotNo: $("swot-no"), swotSource: $("swot-source"), storyNo: $("story-no"), storyCaption: $("story-caption"), storySource: $("story-source"),
    steps: $("steps"),
    picker: $("scenario"), announce: $("announce"), method: $("method"), updates: $("updates"),
    modeTag: $("mode-tag"), modeText: $("mode-text"), modeTip: $("tip-mode"), liveControls: $("live-controls"), pick: document.querySelector(".scenario-pick"), liveOpen: $("btn-live-bar")
  };
  // Back, in the decision bar before the step's action: one step back, as the left arrow key does.
  els.back = h("button", { type: "button", class: "vc-button vc-button--ghost turn-back", id: "btn-back", on: { click: () => backward() } }, icon("chevron-left"), h("span", { class: "turn-back__word" }));
  const tiles = createTiles(document);
  const reportView = createReportView({ dialog: $("report-dialog"), tools: $("report-tools"), body: $("report-body"), announce: (text) => announce(text), onSaved: () => live.markSaved() });

  const state = {
    id: scenarioIdFrom(params.get("scenario")),
    run: null,
    step: 0,
    started: false,
    challenged: false,
    selection: new Set(),
    adopted: null,
    reached: 0,
    litIssue: null,
    open: new Set(),
    attention: false,
    estimates: new Map()
  };
  /** Where the simulation stood when the live run opened, to come back to. */
  let simStep = 0;
  const live = createLive({
    render: () => render(),
    go: (n, opts) => go(n, opts),
    announce: (text) => announce(text),
    leave: () => leaveLive(),
    // The Strategist has answered: its recommendations are ticked, as in a recorded run.
    decide: (ids) => { state.selection = new Set(ids); state.adopted = null; },
    // A new run starts with nothing chosen.
    reset: () => { state.selection = new Set(); state.adopted = null; state.open.clear(); state.litIssue = null; }
  });
  const isLive = () => live.active;
  const itemsOf = (run) => itemsChallenged(run.items, run.issues);

  // ---- language ---------------------------------------------------------------------------------------
  for (const button of document.querySelectorAll(".lang-option")) button.addEventListener("click", () => setLang(button.dataset.lang));
  onLang(() => { showLanguage(getLang()); render(); renderMethodNow(); live?.refreshDialog(); });
  showLanguage(getLang());

  // ---- the scenario picker ----------------------------------------------------------------------------
  fill(els.picker, SCENARIOS.map((s) => h("option", { value: s.id }, s.name)));
  els.picker.value = state.id;
  // A choice made with the arrow keys opens on Enter or on leaving the list, not at each key (WCAG 3.2.2).
  let pickedByKey = false, pending = false;
  const openPicked = () => { if (pending) { pending = false; openScenario(els.picker.value, 0); } };
  els.picker.addEventListener("keydown", (e) => { if (/^(Arrow|Page|Home|End)/.test(e.key)) pickedByKey = true; else if (e.key === "Enter") openPicked(); });
  els.picker.addEventListener("change", () => { pending = true; if (!pickedByKey) openPicked(); pickedByKey = false; });
  els.picker.addEventListener("blur", openPicked);

  // ---- the steps in the band -------------------------------------------------------------------------
  const stepButtons = STEP_KEYS.map((key, n) => {
    const hint = h("span", { class: "vc-step__hint" });
    const label = h("span", { class: "step-name" });
    const b = h("button", { type: "button", class: "vc-step__button", dataset: { step: n }, on: { click: () => go(n) } },
      h("span", { class: "vc-step__marker", "aria-hidden": "true" }, String(n + 1)),
      h("span", { class: "vc-step__label" }, label, hint));
    const li = h("li", { class: "vc-step", dataset: { step: key } }, b);
    els.steps.append(li);
    return { li, b, hint, label, key };
  });

  const decided = () => !!state.adopted && sameChoice(state.adopted, [...state.selection]);
  /** The furthest step the run has reached: Start before the agents run, Summary after the decision. */
  const maxStep = () => (isLive() ? live.maxStep() : !state.started ? STEP.start : decided() ? LAST_STEP : STEP.strategise);
  /** The step waits for the person: the start, the challenge, the decision. */
  function waits() {
    if (isLive()) return ["form", "check", "decide"].includes(live.stepState(state.step));
    if (state.step === STEP.start && !state.started) return true;
    if (state.step === STEP.complete && !state.challenged) return true;
    if (state.step === STEP.strategise && !decided()) return true;
    return false;
  }
  /** A dialog covers the page: the action waits to draw the eye until it closes. */
  const covered = () => !!document.querySelector("dialog[open]");

  function renderStepBar() {
    const max = maxStep();
    stepButtons.forEach(({ li, b, hint, label, key }, n) => {
      const current = n === state.step;
      li.classList.toggle("vc-step--current", current);
      li.classList.toggle("vc-step--done", n < state.step && n <= max);
      if (current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      b.disabled = n > max;
      label.textContent = t(`p.step.${key}`);
      let turn = "";
      if (isLive()) {
        const st = live.stepState(n);
        if (st === "form" || st === "check") turn = t("p.your.turn");
        if (st === "decide") turn = t("p.your.decision");
      } else {
        if (n === STEP.start && !state.started) turn = t("p.your.turn");
        if (n === STEP.complete && state.started && !state.challenged) turn = t("p.your.turn");
        if (n === STEP.strategise && state.reached >= STEP.strategise && !decided()) turn = t("p.your.decision");
      }
      li.dataset.turn = turn ? "yours" : "";
      hint.textContent = turn;
      b.title = b.disabled ? t("p.step.locked") : "";
    });
    els.back.disabled = state.step === 0;
    els.back.querySelector(".turn-back__word").textContent = t("p.back");
  }
  /** Next is off on the last step and at an open decision, and in a live run where the agents have not reached the next step. */
  function nextBlocked() {
    const open = isLive() ? state.step >= maxStep() : state.step === STEP.strategise && !decided();
    return state.step >= LAST_STEP || open;
  }

  // ---- rendering --------------------------------------------------------------------------------------
  function runIn(lang = getLang()) {
    return isLive() ? live.view() : state.run.byLang[lang];
  }
  function estimate() {
    const key = `${state.id}:${getLang()}`;
    if (!state.estimates.has(key)) state.estimates.set(key, estimateRun(state.run.scenario, getLang()));
    return state.estimates.get(key);
  }

  const handlers = {
    start: () => { state.started = true; go(STEP.complete); },
    challenge: () => {
      if (isLive()) { live.challenge(); return; }
      state.challenged = true; go(STEP.challenge);
    },
    next: () => go(state.step + 1),
    adopt: () => {
      state.adopted = [...state.selection];
      calm();
      if (isLive()) { live.adopt(state.adopted); return; }
      render();
      announce(els.title.textContent);
      focusTitle();
    },
    enterLive: () => enterLive(),
    leaveLive: () => leaveLive(),
    toggle: (id, on) => {
      if (on) state.selection.add(id); else state.selection.delete(id);
      render();
    },
    lightIssue: (id) => { state.litIssue = state.litIssue === id ? null : id; render(); },
    replay: () => replay(),
    openReport: () => reportView.open(),
    nextCompany: () => {
      const i = SCENARIOS.findIndex((s) => s.id === state.id);
      openScenario(SCENARIOS[(i + 1) % SCENARIOS.length].id, 0);
    }
  };

  function render() {
    if (!state.run) return;
    const lang = getLang();
    const run = runIn(lang);
    const liveNow = isLive() ? live : null;
    renderMode();
    renderStepBar();
    els.workspace.dataset.step = STEP_KEYS[state.step];
    els.workspace.dataset.mode = liveNow ? "live" : "simulation";

    // The grid shows the story at this step; the items a lit issue names are pointed at. A live run's
    // figures exist once the Analyst has weighed the items.
    const scored = run.factors.length > 0;
    const fixed = state.adopted && scored ? addressed(run, state.adopted) : new Map();
    const lit = new Set();
    if (state.litIssue) {
      const issue = run.issues.find((i) => i.id === state.litIssue);
      if (issue) for (const id of [...issue.items, ...issue.added]) lit.add(id);
    }
    const checking = liveNow && liveNow.stepState(STEP.complete) === "check";
    const view = { run, step: state.step, lang, addressed: fixed, open: state.open, lit, live: liveNow, liveRun: !!liveNow, check: checking ? liveNow.check : null, onToggle: (id, isOpen) => (isOpen ? state.open.add(id) : state.open.delete(id)) };
    els.swotTitle.textContent = run.company.name || t("s.live.title");
    // A live run of a fictional company, filled in for a demo, says so on every step, as a scenario does.
    $("live-fiction").hidden = !(liveNow && run.company.fictional);
    fill(els.grid, gridNodes(view));
    fill(els.legend, legendNodes(view));

    // The story: keep the focus on the control that had it, by its id.
    const active = document.activeElement;
    const focusId = active && els.body.contains(active) && active.id ? active.id : active && els.bar.contains(active) && active.id ? active.id : null;
    const figures = scored ? { before: figuresFor(run, []), after: figuresFor(run, state.adopted || []) } : null;
    const snap = liveNow?.snap;
    const tileModel = liveNow
      ? { lang, live: { figures, issues: run.issues.length > 0 || (snap && ["assess", "strategise", "summary"].includes(snap.step)), items: itemsOf(run), spentEur: snap?.spentEur ?? 0, capEur: snap?.capEur ?? null, model: snap?.settings.model ?? null, decided: !!state.adopted && scored, addressedCount: challengedAddressed(run, fixed), done: snap?.status === "done" } }
      : { lang, loading: false, step: state.step, figures, decided: !!state.adopted && sameChoice(state.adopted, [...state.selection]), addressedCount: challengedAddressed(run, fixed), estimate: estimate(),
        preview: state.selection.size ? { count: state.selection.size, after: figuresFor(run, [...state.selection]), addressedCount: challengedAddressed(run, addressed(run, [...state.selection])) } : null };
    // The report exists from the Summary step on, and for a live run that stopped: what is done.
    const reportLang = liveNow ? (liveNow.run?.rec.language || lang) : lang;
    const report = state.step === STEP.summary || (liveNow && snap?.stop)
      ? reportView.build({
        run: reportLang === lang ? run : runIn(reportLang), lang: reportLang, mode: liveNow ? "live" : "simulation",
        scenario: liveNow ? null : state.run.scenario, chosen: state.adopted || [],
        tiles: tileTexts({ ...tileModel, step: undefined, lang: reportLang }), created: new Date(),
        live: liveNow ? snap : null, estimateModel: liveNow ? null : estimate().model, printable: true
      })
      : null;
    const ctx = {
      run, lang, scenario: state.run.scenario, step: state.step, state, live: liveNow,
      figures, preview: scored ? figuresFor(run, [...state.selection]) : null,
      waits: waits(), attention: state.attention, litIssue: state.litIssue, open: state.open,
      nextCompany: SCENARIOS[(SCENARIOS.findIndex((s) => s.id === state.id) + 1) % SCENARIOS.length].name,
      report: report ? reportView : null,
      handlers
    };
    const story = storyFor(state.step, ctx);
    // The claim: the step's sentence, the words that carry its figure under the highlighter ([…] in the
    // language files). Rewritten only when its words change, so the highlighter draws when the figure moves.
    if (els.title.dataset.claim !== story.title) {
      fill(els.title, claimNodes(story.title));
      els.title.dataset.claim = story.title;
    }
    els.lead.textContent = story.lead;
    fill(els.body, story.body);
    fill(els.bar, els.back, story.bar);
    els.workspace.dataset.wide = story.wide ? "true" : "false";
    // The two exhibits, numbered by step (Exhibit 3.1, Abbildung 3.1), each with its source line. At the
    // decision the strategies take the whole width and are the step's only exhibit.
    const no = state.step + 1;
    els.swotNo.textContent = t("p.exhibit", { n: `${no}.1` });
    els.storyNo.textContent = t("p.exhibit", { n: `${no}.${story.wide ? 1 : 2}` });
    els.storyCaption.textContent = story.caption || "";
    els.swotSource.textContent = liveNow ? t("p.source.swot.live") : t("p.source.swot", { company: run.company.name });
    els.storySource.textContent = story.source || (liveNow ? t("p.source.live") : t("p.source.sim"));
    if (focusId) document.getElementById(focusId)?.focus({ preventScroll: true });

    tiles.render(tileModel);
    renderUpdates();
    // Every short form gets its words the first time this step shows it (glossary.js).
    for (const old of els.workspace.querySelectorAll(".glossary-long")) old.remove();
    els.workspace.normalize();
    expandShortForms(els.workspace, lang);
    requestAnimationFrame(markMore);
  }

  // The claim takes the focus; where the whole page scrolls (a phone, a zoomed window) it scrolls into view.
  function focusTitle() { els.title.focus({ preventScroll: matchMedia("(min-width: 1000px) and (min-height: 600px)").matches }); }

  // A panel with more below its edge fades out at the bottom, so nobody takes its last visible line for the end.
  function markMore() {
    const s = els.scroll;
    // Where the panel does not scroll (a phone: the page does), nothing fades.
    s.dataset.more = String(getComputedStyle(s).overflowY !== "visible" && s.scrollTop + s.clientHeight < s.scrollHeight - 4);
  }

  // Where only the way on is left, the step's action draws the eye (Vici's vc-attention) after a few quiet
  // seconds; a click, a key or a scroll calms it. Where the page waits for the person, the action carries it
  // from the start. Nothing ever presses it.
  let quiet = 0;
  function calm() {
    state.attention = false;
    const cta = document.getElementById("btn-cta");
    if (cta && !waits()) cta.classList.remove("vc-attention");
  }
  function armAttention() {
    clearTimeout(quiet);
    calm();
    quiet = setTimeout(() => {
      const cta = document.getElementById("btn-cta");
      if (!cta || cta.disabled || covered()) return;
      state.attention = true;
      cta.classList.add("vc-attention");
    }, QUIET_MS);
  }
  for (const type of ["pointerdown", "keydown", "wheel"]) document.addEventListener(type, () => armAttention(), { capture: true, passive: true });
  els.scroll.addEventListener("scroll", markMore, { passive: true });
  // Late fonts, an opened table or a new window size change the panel's height without a scroll.
  new ResizeObserver(() => markMore()).observe(els.body);
  els.scroll.addEventListener("toggle", () => requestAnimationFrame(markMore), true);
  addEventListener("resize", markMore);
  // A guide that opened by itself has no button to give the focus back to (Vici returns it to whatever
  // held it at load): the claim takes it, so the next Tab goes on through the step, not past its end.
  let guideByButton = false;
  for (const b of document.querySelectorAll("[data-vc-guide-open]")) b.addEventListener("click", () => { guideByButton = true; });
  for (const g of document.querySelectorAll("dialog.vc-guide")) g.addEventListener("close", () => {
    const byButton = guideByButton;
    guideByButton = false;
    // After Vici's own close handler, whichever was added first.
    setTimeout(() => { if (!byButton || document.activeElement === document.body) focusTitle(); }, 0);
  });

  // ---- navigation -------------------------------------------------------------------------------------
  /** Shows step n, chosen by a click, a key or the step's own action. */
  function go(n, { focus = true } = {}) {
    if (!state.run) return;
    // A later step chosen before the agents ran starts them; Complete's challenge counts as done.
    if (n > STEP.start) state.started = true;
    if (n > STEP.complete) state.challenged = true;
    const target = Math.max(0, Math.min(maxStep(), n));
    state.step = target;
    state.reached = Math.max(state.reached, target);
    state.litIssue = null;
    syncUrl();
    render();
    els.scroll.scrollTop = 0;
    announce(t("p.step.announce", { n: state.step + 1, title: els.title.textContent }));
    armAttention();
    if (focus) focusTitle();
  }
  /**
   * One step on, by the right arrow key, PageDown or a clicker. Where Next is off, nothing moves, and at
   * the open decision a reader is told to decide first.
   */
  function forward() {
    if (nextBlocked()) {
      if (state.step === STEP.strategise) announce(t("p.decide.first"));
      return;
    }
    go(state.step + 1);
  }
  function backward() {
    if (!els.back.disabled) go(state.step - 1);
  }
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (covered()) return;
    const target = e.target;
    if (target?.closest?.("input, textarea, select, [contenteditable]")) return;
    // A presentation clicker sends the arrow keys or PageDown and PageUp: one step on or back.
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); forward(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); backward(); }
  });

  function syncUrl() {
    const u = new URL(location.href);
    if (isLive()) {
      // Nothing of a live run goes into the address.
      u.searchParams.delete("scenario");
      u.searchParams.delete("step");
    } else {
      u.searchParams.set("scenario", state.id);
      if (state.step > 0) u.searchParams.set("step", String(state.step)); else u.searchParams.delete("step");
    }
    history.replaceState(null, "", u);
  }

  // ---- live runs ------------------------------------------------------------------------------------
  /** LIVE or SIMULATION in the band, with its tooltip; the picker, or the live run's controls. */
  function renderMode() {
    const on = isLive();
    els.modeTag.dataset.mode = on ? "live" : "simulation";
    els.modeText.textContent = t(on ? "p.mode.live" : "p.mode.simulation");
    els.modeTip.textContent = t(on ? "p.mode.tip.live" : "p.mode.tip");
    els.pick.hidden = on;
    els.liveOpen.hidden = on;
    // A live run kept in memory is one click away from the simulation.
    $("live-open-text").textContent = t(live.run ? "p.live.return" : "p.live.run");
    els.liveControls.hidden = !on;
    document.documentElement.dataset.mode = on ? "live" : "simulation";
  }

  /** "Run it live": the live run where it stands, or the Start form. */
  function enterLive() {
    simStep = state.step;
    live.active = true;
    state.litIssue = null;
    state.open.clear();
    if (!live.run) { state.selection = new Set(); state.adopted = null; }
    state.step = live.maxStep();
    syncUrl();
    render();
    els.scroll.scrollTop = 0;
    announce(t("p.step.announce", { n: state.step + 1, title: els.title.textContent }));
    focusTitle();
  }

  /** Back to the simulation: the live run stays in memory until Clear everything or the tab closes. */
  function leaveLive() {
    if (!isLive()) { render(); return; }
    live.active = false;
    openScenario(state.id, simStep);
    focusTitle();
  }
  $("btn-sim").addEventListener("click", leaveLive);
  els.liveOpen.addEventListener("click", enterLive);
  $("btn-clear").addEventListener("click", () => live.askClear());

  function announce(text) {
    els.announce.textContent = text;
  }

  // ---- runs -------------------------------------------------------------------------------------------
  /** Opens a scenario at a step; a later step runs the run up to it along the agents' recorded choice. */
  async function openScenario(id, step = 0) {
    state.id = scenarioIdFrom(id);
    els.picker.value = state.id;
    state.run = createRun(await loadScenario(state.id));
    resetRun();
    if (step >= STEP.complete) state.started = true;
    if (step >= STEP.challenge) state.challenged = true;
    if (step >= LAST_STEP) {
      state.adopted = [...state.run.recorded];
      state.selection = new Set(state.run.recorded);
    }
    state.step = Math.max(0, Math.min(maxStep(), step));
    state.reached = state.step;
    renderMethodNow();
    syncUrl();
    render();
    els.scroll.scrollTop = 0;
    armAttention();
  }

  function resetRun() {
    state.started = false;
    state.challenged = false;
    state.adopted = null;
    state.reached = 0;
    state.selection = new Set(state.run.recommended);
    state.litIssue = null;
    state.open.clear();
    state.step = 0;
  }

  /** Again from the start: the same company on its first screen, where the person starts the agents. */
  function replay() {
    resetRun();
    syncUrl();
    render();
    els.scroll.scrollTop = 0;
    announce(t("p.step.announce", { n: 1, title: els.title.textContent }));
    focusTitle();
  }

  function renderMethodNow() {
    if (state.run && els.method) renderMethod(els.method, { sector: state.run.scenario.company.sector, lang: getLang() });
  }

  /** "Check for updates" beside SIMULATION once a scenario's facts are older than 90 days. */
  function renderUpdates() {
    if (!els.updates) return;
    const days = (Date.now() - Date.parse(`${state.run.scenario.as_of}T00:00:00Z`)) / 86400000;
    els.updates.hidden = !(days > STALE_DAYS);
  }

  // ---- start ------------------------------------------------------------------------------------------
  tiles.render({ lang: getLang(), loading: true });
  const asked = Number(params.get("step"));
  await openScenario(state.id, Number.isInteger(asked) && asked > 0 && asked <= LAST_STEP ? asked : 0);
  await fillGuideFigures();
  window.__swot = { version: APP.version, state: () => ({ mode: isLive() ? "live" : "simulation", id: state.id, step: state.step, started: state.started, challenged: state.challenged, adopted: state.adopted, selection: [...state.selection], live: live.snap ? { status: live.snap.status, step: live.snap.step, requests: live.snap.requests, spentEur: live.snap.spentEur, stop: live.snap.stop } : null }) };
}

/**
 * The talk track quotes the figures on screen (Vici's guide rules): each data-fig span in the presenting
 * chapter is filled from the run its script walks through, Arvento Drives (S2) along the agents' recorded
 * choice, through the same engine as the tiles, in its guide's language.
 */
async function fillGuideFigures() {
  const run = createRun(await loadScenario("s2"));
  for (const lang of ["en", "de"]) {
    const guide = document.getElementById(`guide-${lang}`);
    if (!guide) continue;
    const r = run.byLang[lang];
    const before = figuresFor(r, []);
    const after = figuresFor(r, run.recorded);
    const facts = factsFor(r, run.recorded, lang, zoneName);
    const values = {
      company: r.company.name,
      stake: before.stake.priced < before.stake.of ? t("p.fig.stake.part", { stake: money(before.stake.value, lang), priced: before.stake.priced, of: before.stake.of }, lang) : money(before.stake.value, lang),
      challenged: t("p.kpi.items.value", { n: before.items.challenged, total: before.items.total }, lang),
      added: String(before.items.added),
      "efe.before": score(before.efe.before.value, lang),
      "efe.after": score(after.efe.after.value, lang),
      left: facts.left,
      cost: sessionCost(estimateRun(run.scenario, lang).eur, lang),
      "cost.thorough": sessionCost(estimateRun(run.scenario, lang, { modelId: PRESETS.find((p) => p.id === "thorough").model }).eur, lang)
    };
    for (const span of guide.querySelectorAll("[data-fig]")) {
      const v = values[span.dataset.fig];
      if (v !== undefined) span.textContent = v;
    }
  }
}

/**
 * Marks the active language in the switch and shows the How it works button of that language's guide.
 * The other guide stays in the page, closed, for a switch back.
 */
function showLanguage(lang) {
  for (const button of document.querySelectorAll(".lang-option")) button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
  for (const l of ["en", "de"]) {
    const opener = document.querySelector(`[data-vc-guide-open="guide-${l}"]`);
    if (opener) opener.hidden = l !== lang;
    const guide = document.getElementById(`guide-${l}`);
    if (guide && l !== lang && guide.open) guide.close();
  }
}


/** A claim as nodes: the part in […] under Vici's highlighter, the rest as text. */
export function claimNodes(claim) {
  const out = [];
  for (const [i, part] of String(claim || "").split(/\[([^\]]*)\]/).entries()) {
    if (!part) continue;
    out.push(i % 2 ? h("mark", { class: "claim-figure" }, part) : part);
  }
  return out;
}
