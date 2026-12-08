// The four key figures top right (brief 1.2). Each appears at the step that produces it, as in a live run:
// Items challenged at Challenge (Red team), At stake a year and Response to the market at Assess (Analyst);
// until then "…" and the agent it waits for. On Strategise the ticked strategies move three of them as a
// preview, after the decision for good: the old value struck through beside the new, the items addressed in
// the note. Session cost, the estimate of the same run done live, shows throughout. Every value comes from
// the engine (js/engine.js, through js/simulation.js) and js/estimate.js.

import { t, tn } from "./i18n/index.js";
import { h, fill } from "./dom.js";
import { money, score, sessionCost, euros } from "./format.js";
import { MODELS } from "./config.js";
import { STEP } from "./simulation.js";

const TILES = ["stake", "items", "efe", "cost"];

/** The tiles' elements, found once. */
export function createTiles(root = document) {
  const tiles = Object.fromEntries(TILES.map((id) => {
    const el = root.getElementById ? root.getElementById(`kpi-${id}`) : root.querySelector(`#kpi-${id}`);
    return [id, { el, value: el.querySelector(".kpi-value"), note: el.querySelector(".kpi-note") }];
  }));
  return { render: (model) => renderTiles(tiles, model) };
}

/** A value, with what it was struck through; a waiting one over its hidden figure, so the header keeps its size. */
function valueNodes(main, was, unit, ghost) {
  if (ghost) return [h("span", { class: "kpi-ghost", "aria-hidden": "true" }, ghost.main, ghost.unit && h("span", { class: "vc-stat__unit" }, ghost.unit)), h("span", { class: "kpi-main" }, main)];
  const out = [];
  if (was && was !== main) {
    out.push(h("s", { class: "vc-stat__was" }, h("span", { "aria-hidden": "true" }, was), h("span", { class: "vc-visually-hidden" }, t("p.was", { value: was }))));
  }
  out.push(h("span", { class: "kpi-main" }, main));
  if (unit === RESERVE) out.push(h("span", { class: "vc-stat__unit kpi-reserve", "aria-hidden": "true" }, "\u00a0"));
  else if (unit) out.push(h("span", { class: "vc-stat__unit" }, unit));
  return out;
}

/** A tile waiting for the agent that produces it. */
const waitFor = (key, lang, unit = "") => ({ main: t("p.kpi.waiting", null, lang), unit, note: t(key, null, lang), state: "waiting" });

/** A unit line kept free while At stake waits, so the header keeps the height it has with a figure. */
const RESERVE = Symbol("reserve");

function set(tile, { main, was = "", unit = "", note, state = "value", ghost }) {
  const before = tile.value.querySelector(":scope > .kpi-main")?.textContent;
  fill(tile.value, valueNodes(main, was, unit, ghost));
  tile.value.dataset.state = state;
  if (tile.note.textContent !== note) tile.note.textContent = note;
  // A value that changes turns over once, so the room sees it move.
  if (before && before !== main && state === "value") {
    tile.value.classList.remove("flip");
    void tile.value.offsetWidth;
    tile.value.classList.add("flip");
  }
}

/**
 * The four tiles' texts for a model, the one source the tiles and the report share (AC-20): each tile's
 * { main, was, unit, note, state }. model: { lang, loading, step, figures: { before, after }, decided,
 * addressedCount, preview: { after, addressedCount, count } | null, estimate } or { lang, live: {...} }
 * for a live run. Before a scenario has loaded, every tile says "…" and what it waits for; a tile whose
 * agent has not answered by model.step waits too. With no step (the report), every figure shows.
 */
export function tileTexts(model) {
  const { lang } = model;
  if (model.live) return liveTexts(model);
  if (model.loading || !model.figures) return Object.fromEntries(TILES.map((id) => [id, waitFor("p.kpi.loading", lang)]));
  const { before } = model.figures;
  const step = model.step ?? STEP.summary;
  const decided = !!model.decided && step >= STEP.strategise;
  // On Strategise, before the choice is adopted, the strategies ticked so far move the tiles as a preview.
  const preview = !decided && step === STEP.strategise && model.preview?.count > 0 ? model.preview : null;
  const moved = decided ? { after: model.figures.after, addressedCount: model.addressedCount } : preview;
  const stake = before.stake;
  const on = stake.priced < stake.of ? t("p.kpi.stake.on", { priced: stake.priced, of: stake.of }, lang) : "";
  const out = {};
  const assessed = step >= STEP.assess;
  if (!assessed) out.stake = { ...waitFor("p.kpi.wait.analyst", lang), ghost: { main: money(stake.value, lang), unit: on } };
  else if (!moved) out.stake = { main: money(stake.value, lang), unit: on, note: t("p.kpi.stake.note", null, lang) };
  else {
    const after = moved.after, note = preview ? t("p.kpi.stake.preview", null, lang)
      : after.upside > 0 ? t("p.kpi.stake.after.upside", { upside: money(after.upside, lang) }, lang) : t("p.kpi.stake.after", null, lang);
    out.stake = { main: money(after.left, lang), was: money(stake.value, lang), unit: on, note };
  }
  const items = before.items;
  out.items = step < STEP.challenge ? waitFor("p.kpi.wait.red", lang) : {
    main: t("p.kpi.items.value", { n: items.challenged, total: items.total }, lang),
    note: moved ? tn(preview ? "p.kpi.items.preview" : "p.kpi.items.addressed", moved.addressedCount, { of: items.challenged }, lang) : tn("p.kpi.items.added", items.added, {}, lang)
  };
  const efeBefore = score(before.efe.before.value, lang);
  out.efe = !assessed ? waitFor("p.kpi.wait.analyst", lang)
    : { main: moved ? score(moved.after.efe.after.value, lang) : efeBefore, was: moved ? efeBefore : "", note: t("p.kpi.efe.note", null, lang) };
  const model0 = MODELS.find((m) => m.id === model.estimate.model);
  out.cost = { main: sessionCost(model.estimate.eur, lang), note: t("p.kpi.cost.note.sim", { model: model0 ? model0.label : model.estimate.model }, lang) };
  return out;
}

/** The tiles drawn from their texts. */
export function renderTiles(tiles, model) {
  const texts = tileTexts(model);
  for (const id of TILES) set(tiles[id], texts[id]);
}

/**
 * A live run's tiles: each waits, with "…" and the agent it waits for, until that agent has answered;
 * Session cost counts what the API reports against the cap. model.live: { figures (or null before the
 * Analyst), issues (the Red team has answered), items, spentEur, capEur, model, decided, addressedCount }.
 */
function liveTexts(model) {
  const { lang } = model;
  const L = model.live;
  const out = {};
  if (L.figures) {
    const { before, after } = L.figures;
    const stake = before.stake;
    const on = stake.priced < stake.of ? t("p.kpi.stake.on", { priced: stake.priced, of: stake.of }, lang) : "";
    if (L.decided) out.stake = { main: money(after.left, lang), was: money(stake.value, lang), unit: on, note: after.upside > 0 ? t("p.kpi.stake.after.upside", { upside: money(after.upside, lang) }, lang) : t("p.kpi.stake.after", null, lang) };
    else out.stake = { main: money(stake.value, lang), unit: on, note: t("p.kpi.stake.note", null, lang) };
    const efeBefore = score(before.efe.before.value, lang);
    out.efe = { main: L.decided ? score(after.efe.after.value, lang) : efeBefore, was: L.decided ? efeBefore : "", note: t("p.kpi.efe.note", null, lang) };
  } else {
    out.stake = waitFor("p.kpi.wait.analyst", lang, RESERVE);
    out.efe = waitFor("p.kpi.wait.analyst", lang);
  }
  out.items = L.issues
    ? { main: t("p.kpi.items.value", { n: L.items.challenged, total: L.items.total }, lang), note: L.decided ? tn("p.kpi.items.addressed", L.addressedCount, { of: L.items.challenged }, lang) : tn("p.kpi.items.added", L.items.added, {}, lang) }
    : waitFor("p.kpi.wait.red", lang);
  const label = MODELS.find((m) => m.id === L.model)?.label || "";
  out.cost = L.capEur === null
    ? { main: euros(0, lang, 2), note: t("p.kpi.cost.before", null, lang) }
    : { main: euros(L.spentEur, lang), note: L.done ? t("p.kpi.cost.live.done", { model: label, cap: euros(L.capEur, lang, 2) }, lang) : t("p.kpi.cost.live", { cap: euros(L.capEur, lang, 2) }, lang) };
  return out;
}
