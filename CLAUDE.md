# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Basic web calculator: a single-page, zero-dependency HTML/CSS/JavaScript app that runs directly in a browser. No build step, no package manager, no framework.

## Running locally

Open `index.html` directly in a browser, or serve the directory statically:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

There is no build, no test runner, and no linter configured. When adding tooling, update this file.

## Architecture

Three files, loaded by `index.html` in this order — CSS in `<head>`, JS at end of `<body>`:

- `index.html` — static markup. The keypad is a `.keys` grid of `<button>` elements. Each button carries one of three `data-*` attributes that drive behavior: `data-digit` (0–9), `data-operator` (`+`, `-`, `*`, `/`), or `data-action` (`clear`, `sign`, `percent`, `decimal`, `equals`). Adding a new key means adding a button with the appropriate `data-*` attribute — no HTML-to-JS wiring to update.
- `styles.css` — dark theme, CSS grid keypad, BEM-style modifier classes (`key--operator`, `key--equals`, `key--zero`).
- `script.js` — all logic. A single `state` object (`current`, `previous`, `operator`, `justEvaluated`) drives display. One delegated click listener on `.keys` reads `data-*` attributes to dispatch; a separate `keydown` listener maps keyboard input to the same handlers. Every handler mutates `state`, then `render()` writes `state.current` to `#display`.

Key invariants to preserve when editing `script.js`:

- `state.current` is always a string (what the display shows); `state.previous` is a number or `null`.
- `justEvaluated` is `true` immediately after `applyOperator` or `evaluate`, so the next digit replaces the display instead of appending.
- Arithmetic goes through `compute(a, b, op)`. Division by zero returns `NaN`, which `formatResult` converts to `"Error"`. Do not introduce `eval()` — all operators are dispatched explicitly.
- Results are rounded to 10 decimal places in `formatResult` to hide floating-point noise (e.g. `0.1 + 0.2`). Input length is capped by `MAX_LENGTH`.

## Git workflow

Active development branch: `claude/add-claude-documentation-PwRpJ`. Push with `git push -u origin <branch>`; do not push to other branches without explicit permission.
