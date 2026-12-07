// Short forms and unfamiliar names get their words where they first appear (Vici 2.0, "Short forms and
// unfamiliar names"): the room reads a screen from a distance and can't hover. The data stays as the agents
// and the sources wrote it; after each render, expandShortForms() puts the long form in brackets after the
// first time a step shows a term, unless the words already stand beside it. The claim stays as short as
// it is written: the sentence under it, or the exhibit, carries the long form. GLOSSARY is the prototype's
// list; each term's long form is in the language files, under g.long.<term>.

import { h } from "./dom.js";
import { t } from "./i18n/index.js";

/** term: the short form as written; forms: other spellings it covers. Its words are g.long.<term> in the language files. */
export const GLOSSARY = [
  { term: "SWOT" },
  { term: "TOWS", forms: ["TOWS-Matrix"] },
  { term: "IE", forms: ["IE-Matrix"] },
  { term: "SO" },
  { term: "WO" },
  { term: "ST" },
  { term: "WT" },
  { term: "API", forms: ["Claude-API"] },
  { term: "FuelEU" },
  { term: "CountEmissionsEU" },
  { term: "ISO" },
  { term: "EN" },
  { term: "ONE" },
  { term: "TEU" },
  { term: "KfW-ifo", forms: ["KfW-ifo-Fachkräftebarometer"] },
  { term: "EBIT", forms: ["EBIT-Marge"] },
  { term: "BDEW" },
  { term: "IHK" },
  { term: "ZfK" }
];

/** A term's words in a language: g.long.<term>, without its hyphens (g.long.KfWifo). */
const longForm = (term, lang) => t(`g.long.${term.replace(/[^A-Za-z0-9]/g, "")}`, null, lang);

const SKIP = ".vc-claim, script, style, code, pre, svg, dialog, select, option, input, textarea, [data-vc-verbatim], .vc-visually-hidden, .vc-tooltip, .glossary-long";
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const ENTRIES = GLOSSARY.flatMap((g) => [g.term, ...(g.forms || [])].map((form) => ({ form, g })))
  // The longest first, so IE-Matrix is matched before IE.
  .sort((a, b) => b.form.length - a.form.length);
const PATTERN = new RegExp(`(?<![\\p{L}\\p{N}-])(${ENTRIES.map((e) => escape(e.form)).join("|")})(?![\\p{L}\\p{N}]|-[\\p{L}\\p{N}])`, "u");

/**
 * Writes out each term of the glossary the first time it appears in root, in reading order: " (its
 * words)" after it, in a span of its own, unless brackets with words already follow it or it already
 * stands in brackets after its words. Returns the terms it wrote out.
 */
export function expandShortForms(root, lang) {
  const doc = root.ownerDocument;
  const seen = new Set();
  const done = [];
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */, { acceptNode: (n) => (n.parentElement?.closest(SKIP) ? 2 : 1) });
  const nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  const global = new RegExp(PATTERN.source, "gu");
  for (const node of nodes) {
    const text = node.nodeValue;
    const parts = [];
    let last = 0;
    for (const m of text.matchAll(global)) {
      const key = ENTRIES.find((e) => e.form === m[1]).g;
      if (seen.has(key.term)) continue;
      seen.add(key.term);
      const end = m.index + m[1].length;
      // Already written out: "SF (long form)" or "long form (SF)".
      if (/^\s?\([^()]{3,}\)/.test(text.slice(end)) || (/\($/.test(text.slice(0, m.index)) && /^\)/.test(text.slice(end)))) continue;
      parts.push(text.slice(last, end), h("span", { class: "glossary-long" }, ` (${longForm(key.term, lang)})`));
      last = end;
      done.push(key.term);
    }
    if (!parts.length) continue;
    parts.push(text.slice(last));
    node.replaceWith(...parts);
  }
  return done;
}
