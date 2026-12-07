# AGENTS.md

This file provides guidance to AI coding agents working with code in this repository.

## Project Overview

Linguistics Tree Solver is a web app that builds linguistics syntax trees. A user defines a rule set
(parts of speech, EBNF-like phrase structure rules, root tags), types a sentence, and tags each word
with one or more possible parts of speech. The app finds every tree that satisfies both. A word with
several POS tags stands for uncertainty, and the solver tries every combination.

Default rules come from _Syntax: A Generative Introduction, Third Edition_ (Andrew Carnie), changed
where needed to avoid infinite recursion (e.g. `N' → N' (PP)`).

## Commands

Package manager is **pnpm** (pinned via `packageManager`). Node.js 26.

- `pnpm dev` - Dev server on :3000 (Express + Vite middleware, SQLite at `./database.sqlite`)
- `pnpm build` - `react-router typegen` → `tsc --noEmit` → `react-router build` into `dist/`
- `pnpm preview` - Build, then run the production server against `./database.sqlite`
- `pnpm lint` / `pnpm lint:check` - oxlint (type-aware, config in `.oxlintrc.json`)
- `pnpm format` / `pnpm format:check` - oxfmt (no semicolons, single quotes incl. JSX, no trailing
  commas, prose wrapped)
- `pnpm proto` - Regenerate `repo/proto/bundle.js` + `bundle.d.ts` from the `.proto` files

There is **no test suite**. CI (`.github/workflows/build.yml`) runs `lint:check`, `format:check` and
`build` on every push, so `pnpm build` (which typechecks) is the main correctness gate. Pushing a
`v*` tag publishes a Docker image to GHCR (`docker.yml`).

After adding or renaming a route in `pages/routes.ts`, run `pnpm exec react-router typegen` so the
`./+types/<route>` imports resolve.

## Architecture

### Stack

React 19 + React Router v8 in framework mode (SSR), served by Express 5, with better-sqlite3 for
storage, HeroUI v3 (`@heroui/react`) + Tailwind CSS 4 for the UI, and Nearley for parsing.

### Server bootstrap

`server.js` is plain JS and is not bundled. It sets up compression, and then:

- **dev**: Vite in middleware mode, and `ssrLoadModule('./server/app.ts')` on every request (hot
  reload of server code).
- **prod**: serves `dist/client` statically and imports `dist/server/index.js`. That file is
  `server/app.ts` compiled as the SSR entry (`vite.config.ts` sets `rollupOptions.input`).

`server/app.ts` is the real Express app. It holds the JSON body parser, the `/api` router, the 301
redirects for retired routes (`/sentence`, `/viewer`, `/rules/*` → `/`), and the React Router
request handler.

### Persistence

- `repo/database.ts` **throws at import time if `DATABASE_PATH` is unset**. It caches the handle on
  `globalThis` so Vite reloads don't leak connections.
- `initDB()` runs `./repo/db.sql` (relative to the cwd) when `server/app.ts` loads. That is the live
  schema. The root-level `schema.sql` is an unused leftover (TEXT columns, `DROP TABLE`) and should
  not be edited.
- Workspaces store `sentence` and `ruleset` as **protobuf-encoded BLOBs** (`repo/proto/*.proto`).
  `repo/workspace.ts` does the encode/decode and the create/get/update operations. Presets (Basic,
  XBar, DPHypothesis) map `RuleSetType` to the data in `repo/data/`.
- To change a proto: edit the `.proto`, run `pnpm proto`, and import from `repo/proto/bundle.js`.
  The generated bundle is committed.

### API (`server/handlers/`)

Mounted at `/api/workspaces`:

- `POST /` with `{ type: 'basic' | 'xbar' | 'dphypothesis' }` → `{ id }` (UUID)
- `GET /:id` → the decoded workspace
- `PUT /:id` with `{ ruleset, sentence }` as plain JSON in the protobuf message shape, checked with
  `RuleSet.verify` / `Sentence.verify` → 200 or 422

### Routes (`pages/routes.ts`, config-based, `appDirectory: 'pages'`)

- `/` → `home.tsx`, which creates a workspace via `POST` and navigates to its builder
- `/:workspace/builder` → `builder/builder.tsx`
- `/support`, `/support/sharing-trees`, `/support/new-tree-root` → `support/*.tsx`

Each route sets its `<head>` tags through `meta`/`links` exports. Internal navigation must use
`<Link>`, because a plain `<a>` does a full page load.

### Builder data flow (`pages/builder/`)

1. `builder.tsx`'s server `loader` reads SQLite directly and **flattens the decoded protobuf objects
   into the plain `Response` shape** (defined in `useWorkspace.ts`). Loader data is serialized, so
   it must not return class instances.
2. `useWorkspace` turns that into reducer state (POS/roots/word tags become `Set`s). It reads
   `loaderData` only on mount, so the page is keyed by workspace id to force a remount.
3. `useDebounce` (500 ms) sends the full state back with `PUT /api/workspaces/:id` and shows a toast
   on failure. There is no conflict handling: last write wins.
4. `TreeViewer.tsx` spawns the `parser.ts` Web Worker and passes it `buildRulesetGrammar(ruleset)`
   plus the words.

### Grammar → trees

- **Rule text → `Tag[]`**: `parseRuleTags` in `useWorkspace.ts` reads `A`, `{A/B}`, `(A)`, `({A/B})`
  and `(A+)`. Its regex accepts only `[a-zA-Z_]` in names, so POS and rule names can't contain
  digits, apostrophes or other symbols (X-bar levels are written like `N_bar`). `tagToString` is the
  inverse. Known gap: `tagToString` can output `({A/B}+)` (an optional repeated set), but the regex
  reads that text as a required `{A/B}`. Repeated sets survive only when the data is stored as `Tag`
  objects, never when the rule is retyped.
- **Rule set → Nearley source**: `buildRulesetGrammar` (also in `useWorkspace.ts`) emits
  `main -> <roots joined by |>`, then one Nearley rule per syntax rule. POS names become quoted
  string literals, and other names become nonterminals. Optional becomes `:?`, repeated becomes
  `:*`. Each rule has a postprocessor that builds a `{ node, terminals, children }` object.
- **Compile**: `compile-grammar.js` runs Nearley's bootstrapped compiler at runtime and `eval`s the
  generated JS inside the worker.
- **Parse** (`parser.ts`): it takes the Cartesian product of each word's POS set. For each
  combination it **concatenates the POS names with no separator** (`comb.join('')`) and feeds that
  string to Nearley, which matches character by character. It removes duplicate trees by
  `JSON.stringify`, counts terminals per node, then attaches words to the leaves. If no tree is
  found, it builds "expected one of …" errors from Nearley's internal parse table (`parser.table`,
  `buildFirstStateStack`), so expect `@ts-expect-error` there.
- Combinations grow exponentially with words that have several tags. Ambiguous grammars also produce
  many trees.
- `parser.ts` and `compile-grammar.js` are excluded from oxlint.

## Conventions

- Every source file starts with the Apache-2.0 license header (`Copyright <year> Adam Comer`). Keep
  it on new files.
- ES modules throughout (`"type": "module"`). Server-side imports in `server/` and `repo/` use `.js`
  extensions.
- The runtime Docker image is distroless. It copies only `dist/`, prod `node_modules`, `repo/db.sql`
  and `server.js`. Any new file read from disk at runtime must also be added to the `Dockerfile`.
  The container must be given `DATABASE_PATH`.
