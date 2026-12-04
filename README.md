# Sandbox Power

Pause and resume the sandbox machine a thread runs on (exe.dev VM, Modal sandbox) from its header and menus.

![The Pause sandbox button in the header of a thread on a Modal sandbox](screenshots/header-button.png)

When a thread runs on a machine that can be suspended, such as an
[exe.dev VM](https://github.com/erikmay/bb-plugin-environment-exe-dev) or a
Modal sandbox, you can pause that machine when you step away and resume it
from the same thread. Threads on your own computer show nothing.

## What you get

- **Header button:** "Pause sandbox" or "Resume sandbox" in the open thread's
  header, with the machine's name as detail.
- **Thread menus:** the same action in the header menu, the sidebar row menu
  and the right-click menu.
- **Only where it works:** the action appears only for machines whose
  provider supports suspend.
- **No pause mid-turn:** "Pause sandbox" is disabled while the agent is
  working, because bb would refuse it. While a pause or resume runs, the
  action shows "Pausing sandbox…" or "Resuming sandbox…".
- **Clear errors:** a failed pause or resume shows bb's error toast with the
  server's reason.

![Pause sandbox in the thread menu, with the machine's name as detail](screenshots/thread-menu.png)

## Requirements

- bb ≥ 0.51.
- A machine provider plugin with suspend support and its account, for
  example exe.dev VMs or Modal sandboxes. Sandbox Power itself calls no
  external service.

## Install

From the bb marketplace (bb-community):

    bb plugin install sandbox-power

Or straight from GitHub:

    bb plugin install git:https://github.com/erikmay/bb-plugin-sandbox-power.git

There is nothing to configure. The action appears on threads that run on a
suspendable machine.

## How it works

The action calls bb's own `hosts.experimental_suspend` and
`hosts.experimental_resume`, the same path as `bb machine suspend` and
`bb machine resume`. What a pause keeps depends on the provider: exe.dev
keeps memory and disk, Modal snapshots the filesystem. bb's idle pause and
resuming on the next message keep working as before.

The header button and the menu entry share one store in the frontend. It
reads each visible thread's environment from bb, looks up each environment's
machine once, and lists the machines and providers every 5 seconds while a
thread header or thread list is on screen. A thread whose environment is still
being set up gets the action as soon as bb reports the environment's
machine; a lookup that fails is retried every 5 seconds for up to 10 minutes.

There is no server logic and there are no settings: the server entry only
logs that the plugin loaded.

## Notes

- Experimental. Built on bb's `experimental_threadAction` slot and
  `experimental_suspend` / `experimental_resume`, which may change.
- Not affiliated with bb.

## Development

    npm install
    npm run typecheck
    npm test
    bb plugin build
    bb plugin install . --yes

`AGENTS.md` describes the architecture, invariants, releasing, and how to try
changes on a bb server on another machine (`npm run remote:reload`).

## License

MIT © Erik May
