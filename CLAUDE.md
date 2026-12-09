# CLAUDE.md — taolingo

_Last verified: 2026-12-06._

TaoLingo is the static website for TaoLingo (English learning), served at taolingo.com from GitHub Pages via the `CNAME` file. Owned by the taolimited team, unit reserve. `orbital.yaml` has no owner block yet, so the reviewer is assigned by the owning unit.

## Build, test, run, ship

- No build, no package manager, no dependencies. Edit HTML, CSS and JS directly. Never add a bundler, SPA framework, server-side code or `node_modules`.
- Preview: open `index.html`, or serve the repo root with any static server (e.g. `python3 -m http.server`).
- Local-ref check: `node scripts/check-local-refs.mjs .` lists missing local files. `bash scripts/check-new-missing-refs.sh <base-sha>` fails only on refs that are new against the base. Old broken refs exist, so compare against a base.
- CI (`.gitlab-ci.yml`): one job, `check:local-refs`, on merge requests and on `gh-pages`, image `node:26.13.1-trixie`. It has no launch-sequence include. CI guards the files; nothing is built.
- Delivery (`orbital.yaml`): work on `agent/<seat>/<issue>-<slug>`, merge request into `gh-pages`. Never push straight to `gh-pages`. GitHub Pages publishes `gh-pages` on merge. `orbital.yaml` declares `live: none`, so there is no Argo CD app.

## Layout and traps

- `index.html`, `404.html`: the two pages. `CNAME`: the custom domain. Never delete or edit `CNAME`.
- Root-level `styles.*.css`, `main-*.js`, `runtime-*.js`, `polyfills-*.js`, `scripts.*.js`: hashed bundles that `index.html` and `404.html` load. The repo holds no source or build config for them. Do not hand-edit them. Their provenance is unresolved.
- `assets/`: `css/`, `js/` (jQuery plugins, Bootstrap, owl.carousel, main.js, vendored copies), `img/`, `fonts/`. `index.html` has commented-out `node_modules/` references; never add `node_modules`. `assets/js/vendor/` (jQuery 1.12, Modernizr 2.8) and `assets/js/sweetalert2/` are vendored upstream. The sweetalert2 `package.json` is never installed or built, and Renovate ignores that folder.
- `plan.md`: an older modernization brief for an agent. Its direct-push steps are superseded by the delivery rule above.
- `.claude/skills/comfyui/`: image generation (`python3 .claude/skills/comfyui/generate.py`) for new images.
- Everything in this repo is publicly served on merge. Keep internal, org or client detail out of it.

## Standing rules (carried over from the old site standards)

- The site is static files only: no PHP or server code in it (the ComfyUI generator is a dev tool, not part of the site); no dead code or commented-out blocks.
- New images: AVIF, sized to their display size. No AVIF exists yet; legacy JPG, PNG and WebP files remain and are not converted.
- Keep frameworks and libraries current, except the vendored copies (sweetalert2, jQuery, Modernizr).

## Decisions that bind it

- No ADRs in this repo (no `docs/adr`). `orbital.yaml` (schema v1.2, launch-sequence ADR 0016) declares stack `javascript, shell`, `ui.kit: none`, `protection: []`.
- `renovate.json` extends the fleet's shared Renovate preset: green non-major updates automerge weekly, majors get their own MR. The sweetalert2 ignore expires 2027-05-31.

## Fleet standards

Fleet standards and the ownership statement live in the fleet's internal docs. Do not copy them here; this file is published.
