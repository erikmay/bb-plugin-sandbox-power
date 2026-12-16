# AGENTS.md

Operating rules and navigation for coding agents in this repository.

A bb plugin that adds **Pause sandbox / Resume sandbox** to threads whose machine can be suspended (exe.dev VMs, Modal sandboxes, any machine provider with `supportsSuspend`). It has no settings and no server logic; everything lives in the app (frontend) entry.

## Hard Guardrails

- **No remote mutations without approval:** Never push, tag, create a `.changeset/*.md` release file, or run marketplace publication commands unless explicitly asked.
- **Releases use Changesets:** Everyday changes land on `main` and are verified by CI (`ci.yml`). Releases trigger **only** when a `.changeset/<kebab-name>.md` file lands on `main` and CI passes (`release.yml` bumps `package.json`, updates `CHANGELOG.md`, tags `vX.Y.Z`, and creates a GitHub Release). See `.changeset/README.md`.
- **Keep `dependencies` runtime-only:** `bb` installs git plugins with `npm install --omit=dev --omit=optional --ignore-scripts`. Never move runtime imports into `devDependencies`, and never put host-shimmed packages (`react`, `@get-bb/plugin-sdk`, etc.) into `dependencies`.
- **Never test on the user's real bb server:** Use `pnpm check` for offline verification; never create test threads on the live bb instance.
- **No secrets or artifacts in Git:** Never commit `dist/`, `node_modules/`, `.sandbox/`, or `.env*`.

## Commands

| Task                        | Command                                           |
| --------------------------- | ------------------------------------------------- |
| Full check (fast, offline)  | `pnpm check`                                      |
| Format                      | `pnpm format`                                     |
| Tests only                  | `pnpm test`                                       |
| Typecheck only              | `pnpm typecheck`                                  |
| Build plugin bundle         | `pnpm build` (`bb plugin build`)                  |
| Sync SDK type pins          | `pnpm types` (`bb plugin types`)                  |
| Marketplace preflight check | `bb plugin publish --check`                       |
| Remote bb dev reload / logs | `pnpm run remote:reload` / `pnpm run remote:logs` |

## Where Things Are

| Surface                      | Entry point                                                                 |
| ---------------------------- | --------------------------------------------------------------------------- |
| Header button & thread menus | `app.tsx`                                                                   |
| Shared polling & host store  | `sandbox-store.ts`                                                          |
| Pure phase-to-action mapping | `actions.ts`                                                                |
| Required server entry        | `server.ts`                                                                 |
| Remote server dev helper     | `scripts/remote-dev.sh`                                                     |
| Tests                        | `test/actions.test.ts`, `test/sandbox-store.test.ts`, `test/server.test.ts` |

## Invariants

- Both registrations share **one** `SandboxStore` per SDK instance; no per-registration polling.
- The action shows only for hosts whose provider reports `supportsSuspend`.
- Pausing is disabled while the thread is `active`, `starting`, `pending` or `stopping`; bb refuses to suspend a busy machine.
- Every failure of suspend/resume surfaces as a toast.
- `item` stays pure and synchronous (an SDK rule): fetching happens in the store.
- Each thread's environment comes from `useData`'s `experimental_threads`; the store fetches only each environment's machine, once. Never fetch threads one by one.

## Verification Gate

1. **Always:** `pnpm check` must pass (format, type-aware lint, TypeScript 7 typecheck, Vitest suite, and changeset validation).
2. **Before release / install:** `pnpm build` (`bb plugin build`) and `bb plugin publish --check` must pass cleanly.

## Upgrading to a Newer bb

Run `pnpm types` (`bb plugin types`) with the new bb installed, then `pnpm install`, and fix what `pnpm check` reports. Read the real API in `node_modules/@get-bb/plugin-sdk/bundled-types/bb-plugin-sdk-app.d.ts`. Upstream files that matter: `plugins/bb-guide/skills/bb-plugin-authoring/references/frontend-registration.md` (thread action contract) and `packages/sdk/src/areas/hosts.ts` (suspend/resume). If bb gets a native pause control next to the machine chip (`ThreadEnvironmentSummary.tsx`), retire the header button.
