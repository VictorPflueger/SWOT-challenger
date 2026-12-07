// What differs between the prototypes in the shared Vici tests (tests/tokens.mjs, tests/corners.mjs,
// tests/page-icon.mjs and tests/vici-files.mjs). Those four files are the same in every prototype;
// this file is the one place that is not. Everything here is the SWOT Challenger's, version 0.1.0:
// the frame, the guide and the SWOT's four fields. The steps join it with version 0.2.0.

/** The prototype's name, as on its page and on its card on Victor's website. */
export const NAME = "SWOT Challenger";

/**
 * Colour pairs only this prototype draws (the shared shell's pairs are in tests/tokens.mjs):
 * [what, foreground token, background token, kind]. kind "text" needs 4.5:1, "mark" (a line, an icon,
 * a control's border, a bar) 3:1 (WCAG 2.2, 1.4.3 and 1.4.11). Tokens are Vici's, without "--vc-".
 * Decorative outlines (cards, table rules, the rule beside a row's label) carry no information and are
 * not listed, as in the shared shell's pairs.
 */
export const COLOUR_PAIRS = [
  // The header and the strip.
  ["SIMULATION (a plain tag)", "neutral-text", "neutral-bg", "text"],
  ["The active language in the switch", "on-accent", "accent", "text"],
  ["A key figure's note and the sentence under the header", "text-muted", "surface", "text"],
  // The SWOT on its sunken ground.
  ["The SWOT's title", "text", "bg-sunken", "text"],
  ["The SWOT's lead and the labels Helps, Hurts, Inside and Outside", "text-muted", "bg-sunken", "text"],
  ["A field's name and question", "text", "surface", "text"],
  ["A field's common fault", "text-muted", "surface", "text"],
  ["A field's letter and a step's number", "text", "bg-subtle", "text"],
  // The AI: the info colour with the sparkle.
  ["You are interacting with an AI system", "info-text", "info-bg", "text"]
];

/**
 * Colours that must stay apart, beyond the shared ones in tests/tokens.mjs: [what, token, token].
 * The test reports how far apart they stay under colour-vision deficiency; it does not fail on them.
 * An item challenged takes the danger colour and an item addressed the success colour.
 */
export const SEPARATIONS = [
  ["Item states: challenged (danger) vs addressed (success)", "danger-solid", "success-solid"]
];

/**
 * The corners test's tour of the page (tests/corners.mjs): the guide as it opens on a new tab, its talk
 * track, the page behind it and the page in German. visit(name, { settle }) checks the page as it is,
 * settle ms (250) after the step.
 */
export async function cornersTour(page, visit) {
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await page.waitForSelector("dialog.vc-guide[open]", { timeout: 10000 });
  await visit("the guide as it opens");
  await page.click("dialog.vc-guide[open] .vc-guide__rail .vc-step__button >> nth=-1");
  await visit("the guide's talk track");
  await page.keyboard.press("Escape");
  await visit("the SWOT and how a run goes");
  await page.click('.lang-option[data-lang="de"]');
  await visit("the page in German");
}

/**
 * The page icon (tests/page-icon.mjs): the icon and kind of this prototype's card on Victor's website
 * (VictorPflueger/VIP, data/prototypes.js), with Vici 2.0's name for it, and favicon.svg exactly: the
 * icon on a square in the band's colours, drawn for small sizes.
 */
export const PAGE_ICON = {
  icon: "scale",
  kind: "prototype",
  favicon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- SWOT Challenger's page icon: Vici 2.0's scale icon, the icon of its card on Victor Pflüger's
       website (icon and kind: VictorPflueger/VIP, data/prototypes.js), on a square in the colours of
       Vici's band, as Vici's own favicon is: band #250010 and on-band #faf5f5. Vici 2.0 sets no icon in
       a coloured shape on the page; the tab needs a ground of its own, so the square is the band's. The
       icon is drawn bolder than in the sprite so that it still reads at 16 px. -->
  <path d="M0 0H120V120H0Z" fill="#250010"/>
  <g transform="translate(12 12) scale(4)" fill="none" stroke="#faf5f5" stroke-width="2.1" stroke-linecap="butt" stroke-linejoin="miter">
    <path d="M12 3.5 V20.5 M7.5 20.5 H16.5 M4.5 6.5 H19.5 M4.5 6.5 L2.5 13 H6.5 Z M19.5 6.5 L17.5 13 H21.5 Z"/>
  </g>
</svg>
`
};

/**
 * What Vici's shortFormProblems flags on a step that is no short form the room has to decode (the
 * "For Vici" list in history/REVIEW-2.0.md): the matrix's cell numbers in Roman numerals (II to IX),
 * PDF and HTML on the download buttons, and German compounds with a hyphen whose parts each pass
 * (KI-Agenten, E-Mail, US-Zölle, Baden-Württemberg, Abrechnungs-IT).
 */
export function notAShortForm(word, allow) {
  const known = new Set([...allow, "PDF", "HTML"]);
  if (known.has(word) || /^[IVX]{2,4}$/.test(word)) return true;
  const caps = (w) => (w.match(/[A-ZÄÖÜ]/g) || []).length;
  const parts = word.split("-");
  return parts.length > 1 && parts.every((p) => p && (caps(p) < 2 || known.has(p)));
}
