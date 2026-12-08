# SVGenius handover

For an AI agent (or person) picking this repo up cold, to make a fix and ship it. Written 8 December 2026 against `main` at `e3f1f4e` (v1.4.1). Check `git log` for anything newer.

## TL;DR: ship a fix

```bash
# 1. Work on main. No branches, no PRs (owner's rule)
git checkout main && git pull
yarn install                      # always after a pull: deps change often

# 2. Fix, then check it builds
yarn build                        # tsc + vite build. Must pass
cargo test --manifest-path src-tauri/Cargo.toml   # only if you touched Rust

# 3. Bump the version in THREE places (see "Version bump" below)
#    package.json, src-tauri/Cargo.toml, src/lib/about.ts (+ Cargo.lock follows)

# 4. Commit and push to main → web version deploys itself (GitHub Pages)
git commit -am "v1.4.2: <what you fixed>" && git push origin main

# 5. Desktop: start the release build (manual, never tag-triggered)
gh workflow run release.yml --ref main

# 6. Mark publishes the draft release on GitHub → installed apps auto-update
```

Web fix only? Steps 1, 2, 4 are enough (bumping the version is still good manners). Desktop users only get the fix after steps 5 and 6.

## What the app is

SVGenius is a bulk SVG optimiser and small SVG editor. You drop in a folder of icons, pick SVGO settings (presets), and it optimises, trims, resizes, renames and exports them. It also has find and replace, attribute rules, filters and flags, a vector editor (layers, select/direct-select, align, pathfinder, snapping), "Quick Edit" placement on design-principle grids (Material, Lucide, etc.), reports, and `.svgenius` project files.

It ships two ways from one codebase:

- **Desktop app** (macOS universal + Windows) built with Tauri. Identifier `studio.yello.svgenius`. Downloads: https://github.com/marknotton/svgenius/releases/latest
- **Web app** on GitHub Pages: https://marknotton.github.io/svgenius/ (installable PWA, works offline).

Nothing is uploaded anywhere: SVGO runs locally in Web Workers in both.

Owner: Mark Notton (GitHub `marknotton`). He works alone on it.

## Stack

- **Tauri v2** (Rust) shell. Rust only does file IO: scanning folders, reading SVGs, writing exports/zips, settings file, JSON project files, the native menu, file associations, quit/unsaved prompts. See `src-tauri/src/lib.rs`.
- **React 19 + TypeScript**, built with **Vite** (dev server on port **1420**, strict).
- **Yarn 4** (`packageManager: yarn@4.18.1`, `nodeLinker: node-modules`), Yarn workspaces for `packages/*`.
- **Plain CSS** with custom-property tokens (no Tailwind, no Sass). Main stylesheet: `packages/ui/src/styles.css`.
- Key libraries: `svgo` 4 (`svgo/browser` in workers), `paper` 0.12.18 (geometry, trim bounds, pathfinder), `monaco-editor` (lazy-loaded code editor), `fflate` (zips in the browser).
- Tauri plugins: dialog, opener (use this, not shell), clipboard-manager, process, updater.

## Code conventions (follow them)

- **No semicolons. Double quotes.** Two-space indent.
- **British English in all UI copy** ("optimise", "colour", "centre"). Plain, friendly sentences.
- Section comments look like `// ── Title ────────`. Comments explain why, not what.
- Plain CSS, reuse the existing tokens. Brand accent is magenta `#AF307D` (accent-ink `#962868` light / `#EA8FC4` dark).
- Keep things working in **both** desktop and browser. Anything touching files, dialogs, clipboard or the window goes through `src/lib/platform.ts`, never straight to Tauri APIs from a component.
- Keep `@marknotton/svgenius-core` and `@marknotton/svgenius-ui` **backward compatible**: another product (the Symbols Craft CMS plugin) consumes them.
- If you add a dependency, tell Mark to run `yarn install` after pulling (and rebuild Rust if it's a Tauri plugin).

## Repo layout

```
package.json              app version + scripts (version is the source of truth for Tauri too)
vite.config.ts            base path from SVGENIUS_BASE, __APP_VERSION__ define, port 1420
index.html
src/                      the SVGenius app shell (host-specific bits)
  main.tsx                configureHost() for the shared UI, service worker registration
  App.tsx                 wiring: files, presets, export, menus
  components/             AppBar, Footer, AboutDialog, EmptyState, MissingFiles, Updates
  hooks/                  useAppSettings (persisted settings + presets), useItems (file list + optimise queue), useFileWatch
  lib/platform.ts         ★ desktop (Tauri) vs browser wrapper: files, dialogs, settings, clipboard, events
  lib/tauri.ts            typed invoke() wrappers for the Rust commands
  lib/about.ts            ★ HISTORY: release notes shown in About + version history
  lib/updates.ts          desktop auto-update (tauri-plugin-updater)
  lib/project.ts, links.ts  .svgenius project files (v2 links to files on disk, relinking)
  lib/session.ts          web session restore (localStorage)
  lib/exportPlan.ts, download.ts, recent.ts
packages/
  core/                   @marknotton/svgenius-core: the engine (no React)
    src/settings.ts, presets.ts, plugins.ts   SVGO config, presets, plugin catalogue
    src/optimiser.ts + optimiser.worker.ts    Web Worker pool running SVGO
    src/serve.ts          text-only pipeline (no DOM, runs in Node: used by Symbols)
    src/trim.ts           geometry pipeline: grid fit → art scale → adjust → markup → trim → centre → resize
    src/designPrinciples.ts, shapes.ts, geomBounds.ts, paperKit.ts, mergePaths.ts, cutOuts.ts, ...
    src/types.ts          shared types (SvgItem etc.)
  ui/                     @marknotton/svgenius-ui: the React screens
    src/host.ts           ★ host profile (configureHost / host()): svgenius vs symbols adapters + capabilities
    src/components/       FileList, FileRow, ConfigPanel, MarkupDialog (the editor), Quickview (Quick Edit), SettingsDialog, ...
    src/styles.css        all the CSS
src-tauri/
  tauri.conf.json         productName/mainBinaryName "SVGenius", version → ../package.json, updater config, CSP
  Cargo.toml / Cargo.lock crate version (must match package.json)
  capabilities/default.json  Tauri permissions
  src/lib.rs              all Rust commands + native menu + tests
public/                   PWA: manifest.webmanifest, sw.js (service worker), icons
.github/workflows/
  pages.yml               web deploy on push to main
  release.yml             desktop draft release, manual only
PUBLISHING.md             how to publish the npm packages
docs/screenshots, examples/plugins, assets/ (icon sources)
```

Packages are shipped as **TypeScript source** (`exports` point at `src/*.ts`), so there's no package build step. The app imports them through the workspace (`workspace:*`), so app changes in `packages/` deploy with the app without publishing to npm.

## Local development

Mark's only checkout is **`~/Personal/SVGenius`** on his Mac. Don't create worktrees or extra copies.

| Command | What it does |
|---|---|
| `yarn install` | Install deps (run after every pull) |
| `yarn tauri:dev` | Desktop app with hot reload (Vite on :1420) |
| `yarn dev` | Browser version at http://localhost:1420 |
| `yarn build` | `tsc` + `vite build`: the type check. Run before every push |
| `yarn build:web` | Browser build with base `/svgenius/` into `dist/` (what Pages runs) |
| `yarn tauri:build` | Local desktop bundle into `src-tauri/target/release/bundle/` |
| `cargo test --manifest-path src-tauri/Cargo.toml` | Rust unit tests |

There is no JS unit test suite. Verification is `yarn build` passing plus trying the change in the app (browser via `yarn dev` is quickest; Playwright is handy for screenshots).

**Cloud containers (Claude Code on the web):** corepack downloads can be blocked. If `yarn` won't start, use `NODE_USE_ENV_PROXY=1 COREPACK_NPM_REGISTRY=https://registry.npmjs.org yarn install`, or install Yarn directly: `npm i -g @yarnpkg/cli-dist@4.18.1`. Tauri/Rust desktop builds aren't practical there: test the web build and let CI build desktop.

**Testing the web build with seeded data:** the app rewrites its localStorage settings on unload, so seed with Playwright's `page.addInitScript`, not `evaluate` + reload.

## Deployment

### Web (GitHub Pages): automatic

- `.github/workflows/pages.yml` ("Web app") runs on **every push to `main`** (and can be run manually).
- It does `yarn install --immutable` then `yarn build:web` and deploys `dist/`.
- `--immutable` means **`yarn.lock` must be committed and up to date**, or the deploy fails.
- Live in a minute or two at https://marknotton.github.io/svgenius/. Users get it on next load. The service worker (`public/sw.js`) serves hashed `/assets/` from cache and everything else network-first, so a normal reload picks up the new build. Only bump `CACHE` in `sw.js` if you change caching itself.

### Desktop (GitHub Releases + auto-update): manual

1. **Bump the version** (see below) and push to `main`.
2. **Run the release workflow** on `main`:
   ```bash
   gh workflow run release.yml --ref main
   ```
   or GitHub → Actions → "Desktop release" → Run workflow.
3. It builds macOS (`universal-apple-darwin`) and Windows in parallel via `tauri-apps/tauri-action`, and creates a **draft** release named `SVGenius vX.Y.Z` with tag `vX.Y.Z` (from `package.json`). Takes roughly 15 to 25 minutes.
4. **Mark publishes the draft** in GitHub (Releases → edit draft → Publish). Publishing creates the tag. Cloud agents can't publish or edit releases, so hand this step to Mark and give him the link.
5. Installed apps check `https://github.com/marknotton/svgenius/releases/latest/download/latest.json` on launch and offer **Update now**. Nothing reaches users until the draft is published.

Check a run: `gh api 'repos/marknotton/svgenius/actions/runs?per_page=5' --jq '.workflow_runs[]|[.name,.status,.conclusion,.head_sha[0:7]]|@tsv'`.
List releases: `gh api 'repos/marknotton/svgenius/releases?per_page=10' --jq '.[]|[.tag_name,.draft]|@tsv'` (`gh release list` uses GraphQL, which some environments block).

#### Version bump: all the places

| File | What |
|---|---|
| `package.json` | `"version"`. Source of truth: `tauri.conf.json` reads it (`"version": "../package.json"`), Vite injects it as `__APP_VERSION__`, the release tag comes from it |
| `src-tauri/Cargo.toml` | `version = "X.Y.Z"` under `[package]` |
| `src-tauri/Cargo.lock` | the `svgenius` package entry. Updates itself on the next cargo build, or edit the one line by hand |
| `src/lib/about.ts` | add a new entry at the **top** of `HISTORY` (version, date like `"8 December 2026"`, British plain-English notes). This is what users see in About and the update prompt |

`packages/*/package.json` versions are separate (npm only, see below). Don't bump them for an app release.

Use patch bumps for fixes (1.4.1 → 1.4.2). Commit message style: `v1.4.2: short description`.

#### Signing and auto-update

- Update bundles are signed only when repo secrets **`TAURI_SIGNING_PRIVATE_KEY`** and **`TAURI_UPDATER_PUBKEY`** exist (plus optional `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`). The workflow then flips `bundle.createUpdaterArtifacts` on and injects the pubkey into `tauri.conf.json` at build time. They're already set up. Without them the release still builds but has no `latest.json`, so installed apps won't update. A warning in the run log tells you.
- Don't change the `pubkey` or the key pair: every installed copy trusts the current key, and a new key means everyone has to reinstall by hand.
- The apps are **not** Apple/Windows code-signed. Mac users first-open via right-click → Open or `xattr -dr com.apple.quarantine /Applications/SVGenius.app`.
- `mainBinaryName: "SVGenius"` makes the bundle `SVGenius.app`. The dev build may still show lowercase; that's fine.

### npm packages (only if you changed `packages/` AND Symbols needs the fix)

The app does **not** need this: it uses the workspace copies. Publish only when the Symbols plugin needs the change.

- `@marknotton/svgenius-core` and `@marknotton/svgenius-ui`, published from **Mark's personal npm account**. On npm they are still `0.1.0` while the repo has moved on a lot since, so a publish would carry every change since 24 Nov 2026.
- Steps are in `PUBLISHING.md`: bump both versions together, `npm whoami`, `yarn workspace ... pack`, `npm publish` the tarballs, **core first**. This needs Mark's npm login, so in practice Mark runs it.
- npm auto-reviews new publishes for a few minutes before they're installable.
- Symbols (Mark's company's private Craft CMS plugin) is maintained elsewhere by another agent. Don't touch the Symbols or Vow repos from here. Keep exports and `host.ts` backward compatible; anything Symbols-specific hangs off the host profile (`name: "symbols"`, capabilities).

## Pre-deploy checklist

- [ ] On `main`, pulled, `yarn install` done
- [ ] `yarn build` passes (type check + bundle)
- [ ] `cargo test --manifest-path src-tauri/Cargo.toml` passes if Rust changed
- [ ] Tried the fix in the app (web via `yarn dev`, or desktop via `yarn tauri:dev` if it's desktop-only)
- [ ] Works in both desktop and browser paths, or is deliberately gated by `isDesktop`
- [ ] `yarn.lock` committed if deps changed (CI uses `--immutable`)
- [ ] Version bumped in `package.json`, `src-tauri/Cargo.toml`, `Cargo.lock`, and a new `HISTORY` entry in `src/lib/about.ts`
- [ ] No semicolons, double quotes, British copy
- [ ] Pushed to `main` → check the "Web app" Actions run goes green
- [ ] `gh workflow run release.yml --ref main` → check "Desktop release" goes green for both platforms
- [ ] Tell Mark the draft is ready to publish (link to Releases)

## Gotchas

- **Never make `release.yml` trigger on tags or on release publish.** Publishing a draft creates the tag. When it used to trigger on tags, a second build overwrote the Mac `.app.tar.gz` and `.sig` after `latest.json` was written, so installed apps rejected the update (signature mismatch). Fixed in `624d841`: `workflow_dispatch` only. Keep it that way.
- **Don't run the release workflow twice for the same version** once a draft exists: the second run uploads into the same release and can mix files. Delete the old draft first, or bump the version.
- **Tag pushes may be refused** from cloud agents (403). You don't need to push tags anyway: publishing the draft creates them.
- **Cloud agents can't** change repo settings, secrets, Pages config, or publish releases. Those are Mark's.
- **No branches or PRs.** Commit and push straight to `main`. Mark has asked for this repeatedly.
- **Version only in `package.json`?** Then `Cargo.toml` disagrees and About shows no notes. Bump all of them.
- **CSP** in `tauri.conf.json` is strict. Custom SVGO plugins load from blob URLs inside workers only (hence `script-src blob:`). New network calls from the desktop app need `connect-src` added.
- **Tauri permissions**: a new plugin or command needs its permission in `src-tauri/capabilities/default.json`, and the command registered in `lib.rs`'s `invoke_handler`.
- **Project files are v2**: entries link to files on disk (path + `rel`), markup only for pasted/edited/missing items. v1 projects must still open. The web build still embeds markup.
- **Pasted items** use fake paths `pasted:<id>/<name>` (`isPasted`), so nothing should read, watch or reveal them.
- **Known open issue**: Mark reported the Filter field dropdown "won't open". It couldn't be reproduced in Chromium; probably WebKit (macOS webview) only. Check in `yarn tauri:dev`, not just Chrome, for UI bugs Mark sees on the Mac.
- **WebKit vs Chromium**: the Mac desktop app runs WKWebView (target `safari16`); Windows runs WebView2. Something fine in Chrome can break on the Mac.

## Useful links

- Repo: https://github.com/marknotton/svgenius
- Web app: https://marknotton.github.io/svgenius/
- Releases: https://github.com/marknotton/svgenius/releases
- Actions: https://github.com/marknotton/svgenius/actions
- npm: https://www.npmjs.com/package/@marknotton/svgenius-core, https://www.npmjs.com/package/@marknotton/svgenius-ui
- Tauri v2 docs: https://v2.tauri.app (updater: https://v2.tauri.app/plugin/updater/)
