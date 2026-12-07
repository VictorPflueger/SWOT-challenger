# Vici, copied into this prototype

These files come unchanged from Vici, Victor Pflüger's design system
(<https://victorpflueger.github.io/ViciDesign/index.html>): version **v2.0.0** as it stands on main at commit **`bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235`**
(7 December 2026). No tag v2.0.0 existed when the prototypes moved to 2.0, so every prototype of the move shares this one commit.
`dist/` and `assets/` are the commit's folders, whole and unchanged, and `LICENSE` its licence. The prototype loads these files
from here rather than from a CDN, so every page is served from this site alone.

| File here | What it is |
|---|---|
| `dist/vici.min.css` | Vici's stylesheet, which the page loads: tokens, light and dark theme, components, icons |
| `dist/vici.css` | The same stylesheet, not minified, for reading |
| `dist/vici-tokens.css` | The tokens alone, as custom properties |
| `dist/vici-icons.svg` | Vici's icons as one sprite |
| `dist/vici.js` | Vici's small script: theme toggle, tooltips, the How it works guide, the highlighter and the report |
| `dist/vici-theme.js` | Applies the remembered theme before the first paint, without an inline script; the page loads it in the head |
| `dist/tokens.json` | Vici's token values, light and dark, for scripts and tests (the colour checks read it) |
| `assets/fonts/*.woff2` | Source Serif 4, Source Sans 3 and Source Code Pro, as the stylesheet expects them |
| `assets/fonts/OFL-*.txt` | The SIL Open Font License of each font family |
| `assets/brand/*.jpg` | Victor's portrait, for the byline |
| `assets/brand/icons/*` | Vici's own favicons and app icons, not used by this prototype |
| `assets/logo/*.svg` | Vici's logo |
| `assets/logo/*/*.svg` | Vici's logo in its variants |
| `assets/logo/archive/*/*` | Vici's earlier logos |
| `assets/docs/*.js` | Scripts of Vici's documentation site, not used by this prototype |
| `assets/docs/*.css` | The stylesheet of Vici's documentation site, not used by this prototype |
| `assets/marks/*.png` | LinkedIn's [in] logo in black, white and LinkedIn blue, as LinkedIn publishes it |
| `assets/marks/github.svg` | GitHub's mark, from Octicons |
| `assets/marks/OCTICONS-LICENSE` | The licence of GitHub's mark |
| `assets/marks/README.md` | Where the marks come from and how they may be used |
| `LICENSE` | Vici's licence |
