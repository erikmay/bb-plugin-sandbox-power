# Changelog

## 0.3.2 - 2026-12-14

- Requires bb ≥ 0.52 (plugin SDK ≥ 0.6.255); built against plugin SDK 0.6.321.

## 0.3.1 - 2026-12-04

- README, marketplace overview, keywords and screenshots in the shared plugin
  schema. No change to the plugin.

## 0.3.0 - 2026-12-02

- Requires bb 0.51 (Plugin SDK 0.6.216).
- Fewer requests: the action reads each thread's environment from bb instead
  of fetching every thread on screen, and looks each environment's machine up
  once. A thread whose environment is still being set up gets the action as
  soon as bb reports the environment.
- A failed pause or resume shows bb's own error toast with the server's
  reason instead of "HTTP <status>: …".

## 0.2.1 - 2026-11-27

- Leaner repository: removed the upstream-drift watcher, the Claude Code agent
  workflow, Dependabot, issue and PR templates, the doctor script and the
  separate validation guide. `AGENTS.md` covers it in one place. No change to
  the plugin.

## 0.2.0 - 2026-11-26

- One shared store for both registrations (header button and menu entry):
  hosts and threads are fetched once instead of twice, and polling stops when
  nothing shows the action.
- Only machines whose provider supports suspend get the action (manual
  machines no longer show a button that cannot work).
- "Pause sandbox" is disabled while the thread's agent is working, because bb
  refuses to suspend a busy machine; failures now show a toast instead of
  failing silently.
- Threads whose environment is still provisioning are re-checked every 5 s for
  up to 10 minutes.
- Unit tests, CI, upstream tracking, doctor script and validation guide.

## 0.1.0 - 2026-11-26

- Pause/Resume sandbox action in the thread header and thread menus.
