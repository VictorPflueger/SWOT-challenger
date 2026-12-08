// The runnable gates of history/GATES.md, the Vici 2.0 rebuild of SWOT Challenger. Each prints
// "GATE <name> OK" only when everything it names holds, and exits 1 with what failed otherwise.
// ViciDesign comes from VICI_DIR or ../ViciDesign, the Prototype Ideator from IDEATOR_DIR or
// ../PrototypeIdeator; Playwright from NODE_PATH or `npm root -g`, as the test suites find it.
// Usage: node history/gates.mjs <vici|page|guide|node-suites|browser-suites|no-test-lost|idle|exhibit|icon|case|docs|shots>
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VICI = path.resolve(process.env.VICI_DIR || path.join(ROOT, "..", "ViciDesign"));
const IDEATOR = path.resolve(process.env.IDEATOR_DIR || path.join(ROOT, "..", "PrototypeIdeator"));
const PIN = "bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235";
const npmRoot = () => { try { return execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(); } catch { return ""; } };
const NODE_PATH = process.env.NODE_PATH || npmRoot();
const ENV = { ...process.env, VICI_DIR: VICI, IDEATOR_DIR: IDEATOR, NODE_PATH };
const read = (f) => readFileSync(path.join(ROOT, f), "utf8");

const problems = [];
const fail = (what) => problems.push(what);
/** Runs a script with node; returns { code, out }. */
function run(args, { cwd = ROOT, timeout = 30 * 60 * 1000 } = {}) {
  const r = spawnSync(process.execPath, args, { cwd, env: ENV, encoding: "utf8", timeout, maxBuffer: 512 * 1024 * 1024 });
  return { code: r.status, out: `${r.stdout || ""}${r.stderr || ""}` };
}
const tail = (out, n = 8) => out.split("\n").filter((l) => /FAIL|Error|✗/.test(l)).slice(0, n).join(" | ") || out.split("\n").filter(Boolean).slice(-n).join(" | ");
/** Runs suites through tests/run-all.mjs with Vici and the Ideator required; each must pass. */
function suites(ids) {
  const r = run(["tests/run-all.mjs", "--require-vici", "--require-ideator", ...ids]);
  const summary = r.out.slice(r.out.lastIndexOf("=== Summary ==="));
  for (const id of ids) if (!new RegExp(`^PASS  ${id}\\b`, "m").test(summary)) fail(`suite ${id} did not pass: ${tail(r.out)}`);
  if (r.code !== 0) fail(`run-all exited ${r.code}`);
}
async function playwright() {
  const require = createRequire(import.meta.url);
  for (const base of [NODE_PATH, ...String(NODE_PATH).split(path.delimiter)]) {
    try { return require(path.join(base, "playwright")); } catch { /* next */ }
  }
  return require("playwright");
}
async function serve() {
  const { serveStatic } = await import(path.join(ROOT, "tests", "lib", "harness.mjs"));
  return serveStatic(ROOT, 9400 + Math.floor(Math.random() * 400));
}

const GATES = {
  // G1: vici/ is the pinned commit's dist/ and assets/, byte for byte, and nothing of 1.x.
  async vici() {
    let head = "";
    try { head = execFileSync("git", ["-C", VICI, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch { fail(`no ViciDesign git checkout at ${VICI}`); }
    if (head && head !== PIN) fail(`ViciDesign is at ${head}, not the pin ${PIN}`);
    const theirs = [];
    const walk = (base, rel) => { for (const f of readdirSync(path.join(base, rel))) { const p = path.join(rel, f); if (statSync(path.join(base, p)).isDirectory()) walk(base, p); else theirs.push(p); } };
    for (const d of ["dist", "assets"]) walk(VICI, d);
    for (const f of theirs) {
      const ours = path.join(ROOT, "vici", f);
      if (!existsSync(ours)) fail(`vici/${f} is missing`);
      else if (!readFileSync(ours).equals(readFileSync(path.join(VICI, f)))) fail(`vici/${f} differs from ViciDesign`);
    }
    const mine = [];
    const walk2 = (rel) => { for (const f of readdirSync(path.join(ROOT, "vici", rel))) { const p = path.join(rel, f); if (statSync(path.join(ROOT, "vici", p)).isDirectory()) walk2(p); else mine.push(p.split(path.sep).join("/")); } };
    walk2(".");
    const extra = mine.map((f) => f.replace(/^\.\//, "")).filter((f) => !theirs.includes(f) && f !== "README.md" && f !== "LICENSE");
    if (extra.length) fail(`vici/ holds files the pin does not: ${extra.slice(0, 5).join(", ")}`);
    if (!/"version":\s*"2\.0\.0"/.test(readFileSync(path.join(VICI, "package.json"), "utf8"))) fail("the pinned ViciDesign is not version 2.0.0");
    if (!read("vici/README.md").includes(PIN)) fail("vici/README.md does not name the pin");
    if (!read(".github/workflows/tests.yml").includes(PIN)) fail("the workflow does not check out the pin");
  },
  // G2: Vici's page check on every HTML file of the app.
  async page() {
    const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
    if (!pages.length) fail("no HTML file");
    for (const f of pages) {
      const r = run([path.join(VICI, "integrations", "claude", "skills", "vici", "scripts", "check-page.mjs"), path.join(ROOT, f), "--storage-allow", "js/lang.js"]);
      if (r.code !== 0 || !/PAGE OK/.test(r.out)) fail(`${f}: ${tail(r.out)}`);
    }
  },
  // G3: ViciDesign's drive of the guide, over http.
  async guide() {
    const server = await serve();
    try {
      // Not spawnSync: the static server runs in this process and must answer while the check drives it.
      const r = await new Promise((resolve) => {
        const child = spawn(process.execPath, [path.join(VICI, "scripts", "check-guide-render.mjs"), server.base], { cwd: VICI, env: ENV });
        let out = "";
        child.stdout.on("data", (d) => { out += d; });
        child.stderr.on("data", (d) => { out += d; });
        const timer = setTimeout(() => child.kill("SIGKILL"), 10 * 60 * 1000);
        child.on("close", (code) => { clearTimeout(timer); resolve({ code, out }); });
      });
      if (r.code !== 0 || !/GUIDE BEHAVIOUR OK/.test(r.out)) fail(`check-guide-render: ${tail(r.out)}`);
    } finally { await server.close(); }
  },
  // G4 and G5: the suites.
  async "node-suites"() { suites(["tokens", "page-icon", "vici-files", "engine", "schemas", "kpis", "scenarios", "audit", "unit", "guards", "i18n", "policy", "hygiene", "docs", "lean", "parity", "handoff"]); },
  async "browser-suites"() { suites(["vici", "smoke", "presenter", "layout", "access", "corners", "live", "report"]); },
  // G6: every suite of main is here, under its own name or the one it was renamed to, and nothing is skipped.
  async "no-test-lost"() {
    const RENAMED = { "tests/hexagon.mjs": "tests/corners.mjs", hexagon: "corners" };
    let mainFiles = [];
    let mainIds = [];
    try {
      mainFiles = execFileSync("git", ["-C", ROOT, "ls-tree", "-r", "--name-only", "origin/main", "tests/"], { encoding: "utf8" }).split("\n").filter((f) => f.endsWith(".mjs"));
      mainIds = [...execFileSync("git", ["-C", ROOT, "show", "origin/main:tests/run-all.mjs"], { encoding: "utf8" }).matchAll(/\bid: "([\w-]+)"/g)].map((m) => m[1]);
    } catch (e) { fail(`cannot read origin/main: ${e.message}`); return; }
    if (mainFiles.length < 20 || mainIds.length < 20) fail(`origin/main shows ${mainFiles.length} test files and ${mainIds.length} suites, too few to be real`);
    for (const f of mainFiles) if (!existsSync(path.join(ROOT, RENAMED[f] || f))) fail(`${f} of main is gone`);
    const ids = [...read("tests/run-all.mjs").matchAll(/\bid: "([\w-]+)"/g)].map((m) => m[1]);
    for (const id of mainIds) if (!ids.includes(RENAMED[id] || id)) fail(`suite ${id} of main no longer runs`);
    const ci = read(".github/workflows/tests.yml");
    for (const id of ["vici", "smoke", "presenter", "layout", "access", "corners", "live", "report"]) if (!new RegExp(`run-all\\.mjs[^\\n]*\\b${id}\\b`).test(ci)) fail(`CI does not run ${id}`);
    const diff = execFileSync("git", ["-C", ROOT, "diff", "origin/main", "--", "tests/", ".github/"], { encoding: "utf8" });
    const added = diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
    const skips = added.filter((l) => /\.skip\(|\bit\.only\(|\bxit\(|process\.exit\(0\)\s*;?\s*\/\/\s*skip|continue-on-error:\s*true/.test(l));
    if (skips.length) fail(`the branch adds a skip: ${skips.slice(0, 3).join(" | ")}`);
  },
  // G7: the 30-second idle check of tests/presenter.mjs, with its planted timer.
  async idle() {
    const r = run(["tests/presenter.mjs", "--require-vici"]);
    if (!/^IDLE OK$/m.test(r.out)) fail(`presenter's IDLE group: ${tail(r.out)}`);
    if (!/^PASS {2}control: a timer planted/m.test(r.out)) fail("the planted timer's control did not pass");
    if (!/^PASS {2}each of the 24 steps/m.test(r.out)) fail("the 24 steps were not all left alone for 30 seconds");
  },
  // G8: every step's first view at 1280 × 720 is an exhibit, and Vici's per-step checks pass (tests/vici.mjs).
  async exhibit() {
    const v = run(["tests/vici.mjs", "--require-vici"]);
    if (!/^VICI OK$/m.test(v.out)) fail(`tests/vici.mjs: ${tail(v.out)}`);
    if (!/^PASS {2}rendered in English: all 18 steps pass Vici's exhibit/m.test(v.out) || !/^PASS {2}rendered in German: all 18 steps pass Vici's exhibit/m.test(v.out)) fail("the per-step exhibit checks did not run in both languages");
    const { chromium } = await playwright();
    const browser = await chromium.launch();
    const server = await serve();
    try {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      for (const lang of ["en", "de"]) for (const sc of ["s1", "s2", "s3"]) for (let step = 0; step <= 5; step++) {
        await page.goto(`${server.base}?guide=0&lang=${lang}&scenario=${sc}&step=${step}`);
        await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
        const bad = await page.evaluate(() => {
          const out = [];
          const W = innerWidth;
          const H = innerHeight;
          const box = (el) => el && el.getBoundingClientRect();
          const inView = (el) => { const r = box(el); return r && r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= H + 1 && r.right <= W + 1; };
          const band = document.querySelector("body.vc-screen > header.vc-header");
          if (!band || !inView(band)) out.push("no band in view");
          if (!/^(SIMULATION|LIVE)$/.test(document.getElementById("mode-text")?.textContent.trim() || "")) out.push("the band says neither SIMULATION nor LIVE");
          if (!band?.querySelector("ol.vc-stepper .vc-step__button[aria-current='step']")) out.push("no stepper with the current step");
          const h1 = document.querySelectorAll("h1");
          const claim = document.querySelector(".vc-screen__head h1.vc-claim");
          if (h1.length !== 1 || !claim || !inView(claim)) out.push("not one h1 claim in view");
          if (!claim?.querySelector("mark")) out.push("the claim has no figure in a mark");
          const stats = [...document.querySelectorAll(".vc-screen__head .vc-figures .vc-stat[data-vc-kpi]")];
          if (stats.length < 2 || stats.length > 4 || !stats.every(inView)) out.push(`${stats.length} key figures in view, not 2 to 4`);
          if (claim && stats.length && !(box(stats[0]).left > box(claim).left && box(stats[0]).top < box(claim).bottom)) out.push("the key figures are not top right of the claim");
          const exhibits = [...document.querySelectorAll(".vc-screen__body figure.vc-exhibit")].filter((f) => box(f).width > 0);
          if (!exhibits.length) out.push("no exhibit");
          for (const f of exhibits) {
            if (!/^(Exhibit|Abbildung) \d+\.\d+$/.test(f.querySelector("figcaption .vc-exhibit__no")?.textContent.trim() || "")) out.push(`exhibit ${f.id} has no number`);
            const src = f.querySelector(".vc-exhibit__source");
            if (!src || !/^(Source|Quelle):/.test(src.textContent.trim()) || !inView(src)) out.push(`exhibit ${f.id} has no source line in view`);
          }
          const turn = document.querySelector(".vc-turn");
          const action = turn?.querySelector("#btn-cta");
          if (!turn || !inView(turn) || !action || !inView(action)) out.push("no decision bar with its action in view");
          const byline = document.querySelector(".vc-screen__foot .vc-byline");
          if (!byline || !inView(byline) || [...document.querySelectorAll(".vc-byline")].filter((b) => !b.closest("dialog")).length !== 1) out.push("the byline is not once, in the foot, in view");
          if (document.documentElement.scrollHeight > H + 1 || document.documentElement.scrollWidth > W + 1) out.push("the page scrolls");
          return out;
        });
        for (const b of bad) fail(`${lang} ${sc} step ${step}: ${b}`);
      }
    } finally { await server.close(); await browser.close(); }
  },
  // G9: the page icon.
  async icon() {
    const r = run(["tests/page-icon.mjs"]);
    if (r.code !== 0) fail(`tests/page-icon.mjs: ${tail(r.out)}`);
    // The card on Victor's website: VictorPflueger/VIP, data/prototypes.js, from a checkout next to this
    // repository (VIP_DIR) or the published site.
    let card = "";
    const vip = path.resolve(process.env.VIP_DIR || path.join(ROOT, "..", "VIP"), "data", "prototypes.js");
    if (existsSync(vip)) card = readFileSync(vip, "utf8");
    else { try { card = execFileSync("curl", ["-fsSL", "--max-time", "20", "https://victorpflueger.github.io/VIP/data/prototypes.js"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { fail("the website's card could not be read (VIP_DIR or the published site)"); } }
    if (card) {
      const at = card.indexOf('name: "SWOT Challenger"');
      const entry = at < 0 ? "" : card.slice(at, card.indexOf("\n  }", at));
      const icon = (entry.match(/\bicon:\s*["']([\w-]+)["']/) || [])[1];
      if (icon !== "scale") fail(`the website's card shows the icon ${icon || "(none found)"}, not scale`);
    }
    if (!/vc-header__brand"><span class="vc-icon vc-icon--scale"/.test(read("index.html"))) fail("the band does not show the scale icon");
  },
  // G10: the case is unchanged.
  async case() { suites(["engine", "scenarios", "audit", "handoff", "parity", "kpis"]); },
  // G11: the documents describe the version js/config.js names (2.0.x) and the exhibit, with nothing that moves on by itself.
  async docs() {
    const version = (read("js/config.js").match(/version: "(2\.0\.\d+)"/) || [])[1];
    if (!version) fail("js/config.js is not a 2.0 version");
    const docs = { "README.md": read("README.md"), "DESIGN.md": read("DESIGN.md"), "DEMO_SCRIPT.md": read("DEMO_SCRIPT.md") };
    for (const [f, text] of Object.entries(docs)) {
      if (version && !text.includes(`Version ${version}`) && !text.includes(`version ${version}`)) fail(`${f} does not name version ${version}`);
      const walk = text.split("\n").filter((l) => /\bPlay\b|\bautoplay\b|\bauto-play\b|\bcountdown\b|\bAbspielen\b|Leertaste|Space pauses|plays on|stays 7 to 14/i.test(l));
      if (walk.length) fail(`${f} still describes a walk that moves on by itself: ${walk[0].slice(0, 90)}`);
    }
    if (!/exhibit/i.test(docs["README.md"]) || !/exhibit/i.test(docs["DESIGN.md"])) fail("README.md and DESIGN.md do not describe the exhibit");
    const r = run(["tests/docs.mjs"]);
    if (r.code !== 0) fail(`tests/docs.mjs: ${tail(r.out)}`);
  },
  // G12: the pull request's screenshots: every step at three sizes in both themes.
  async shots() {
    const dir = path.join(ROOT, "history", "shots");
    const have = existsSync(dir) ? new Set(readdirSync(dir)) : new Set();
    let n = 0;
    for (const size of ["1920x1080", "1280x720", "375"]) for (const theme of ["light", "dark"]) for (let step = 0; step <= 5; step++) {
      const f = `after-${size}-${theme}-${step}.jpg`;
      n += 1;
      if (!have.has(f)) fail(`history/shots/${f} is missing`);
      else if (statSync(path.join(dir, f)).size < 8000) fail(`history/shots/${f} is too small to be a screenshot`);
    }
    for (const theme of ["light", "dark"]) if (!have.has(`before-1280x720-${theme}-2.jpg`)) fail(`history/shots/before-1280x720-${theme}-2.jpg is missing`);
    if (n !== 36) fail(`${n} views, not 36`);
  }
};

const name = process.argv[2];
if (!GATES[name]) {
  console.error(`Usage: node history/gates.mjs <${Object.keys(GATES).join("|")}>`);
  process.exit(2);
}
await GATES[name]();
if (problems.length) {
  console.log(`GATE ${name} FAILED`);
  for (const p of problems.slice(0, 40)) console.log(`  - ${p}`);
  process.exit(1);
}
console.log(`GATE ${name} OK`);
