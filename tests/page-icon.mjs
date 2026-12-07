// The page icon: a prototype's mark is the icon its card shows on Victor's website, Vici 2.0's icon of
// that name on its own (2.0 sets no icon in a coloured shape).
//   favicon   favicon.svg is exactly the card's icon on a square in the band's colours (byte for byte);
//   page      the band's brand and the loading screen show the icon with Vici's classes beside the name
//             (the loading screen's at vc-icon--xl), and no 1.x cell (vc-cell) is left;
//   website   when a checkout of the website (VictorPflueger/VIP) sits next to this repository, its
//             data/prototypes.js still gives this prototype the same icon and kind. Without one,
//             that part is skipped and says so. If the card changes, the page icon changes with it.
// The same file in all four prototypes; the values are in tests/lib/prototype.mjs.
// Usage: node tests/page-icon.mjs
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT } from "./lib/harness.mjs";
import { NAME, PAGE_ICON } from "./lib/prototype.mjs";

const results = [];
const check = (ok, what) => results.push([ok, what]);
const read = (f) => readFileSync(path.join(APP_ROOT, f), "utf8");

// favicon.svg, byte for byte.
const favicon = read("favicon.svg");
check(favicon === PAGE_ICON.favicon, `favicon.svg is exactly the ${PAGE_ICON.icon} icon on the band's square${favicon === PAGE_ICON.favicon ? "" : ` (${favicon.length} bytes, expected ${PAGE_ICON.favicon.length})`}`);
const html = read("index.html");
check(/<link rel="icon" href="favicon\.svg" type="image\/svg\+xml">/.test(html), "index.html names favicon.svg as the page's icon");

const section = (re) => (html.match(re) || [])[0] || "";
/** The icons in a stretch of markup: [{ classes, hidden }]. */
const icons = (markup) => [...markup.matchAll(/<span\b([^>]*\bclass="(vc-icon\b[^"]*)"[^>]*)><\/span>/g)].map((m) => ({ classes: m[2].split(/\s+/), hidden: /\baria-hidden="true"/.test(m[1]) }));
const brand = section(/<span class="vc-header__brand">[\s\S]*?<\/span><\/span>/);
const boot = section(/<p class="boot-brand">[\s\S]*?<\/p>/);
const want = (c, extra = []) => c.hidden && c.classes.includes(`vc-icon--${PAGE_ICON.icon}`) && extra.every((x) => c.classes.includes(x));
const inBrand = icons(brand);
check(inBrand.length === 1 && want(inBrand[0]), `the band's brand shows vc-icon--${PAGE_ICON.icon}, hidden from screen readers (${JSON.stringify(inBrand)})`);
check(brand.includes(NAME), `the band keeps the name "${NAME}" beside the icon`);
const inBoot = icons(boot);
check(inBoot.length === 1 && want(inBoot[0], ["vc-icon--xl"]), `the loading screen shows the icon at vc-icon--xl next to the name (${JSON.stringify(inBoot)})`);
check(boot.includes(NAME), `the loading screen names "${NAME}"`);
check(!/\bvc-cell\b/.test(html), "no 1.x cell (vc-cell) is left on the page");

// The website's card, when its checkout sits next to this repository.
const site = ["VIP", "vip"].map((d) => path.resolve(APP_ROOT, "..", d, "data", "prototypes.js")).find((f) => existsSync(f));
let skipped = null;
if (site) {
  const context = { window: {} };
  vm.runInNewContext(readFileSync(site, "utf8"), context, { filename: site });
  const card = (context.window.PROTOTYPES || []).find((p) => p.name === NAME);
  const kind = (card?.kind || "prototype").trim().toLowerCase();
  check(!!card, `the website lists ${NAME} (${path.relative(APP_ROOT, site)})`);
  check(card?.icon === PAGE_ICON.icon, `the website's card shows the icon "${PAGE_ICON.icon}" (it shows "${card?.icon}")`);
  check(kind === PAGE_ICON.kind, `the website's card is a ${PAGE_ICON.kind} (it is a ${kind})`);
} else {
  skipped = "no checkout of the website (VIP) next to this repository: its card was not compared";
}

for (const [ok, what] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
if (skipped) console.log(`SKIP  ${skipped}`);
const failed = results.filter(([ok]) => !ok).length;
if (failed) {
  console.error(`\n${failed} page-icon check(s) failed.`);
  process.exit(1);
}
console.log(`\nThe page icon matches ${NAME}'s card${skipped ? " (the website itself not compared)" : " on the website"}.`);
