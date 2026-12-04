When a thread runs on a machine that can be suspended, such as an exe.dev VM
or a Modal sandbox, Sandbox Power lets you pause that machine when you step
away and resume it from the same thread. Threads on your own computer show
nothing.

## What you get

- A Pause sandbox or Resume sandbox button in the open thread's header, with
  the machine's name next to it.
- The same action in every thread menu: the header menu, the sidebar row
  menu and the right-click menu.
- Pausing is disabled while the thread's agent is working, because bb would
  refuse it. A failed pause or resume shows bb's error toast with the
  server's reason.

## How it works

The action calls bb's own machine suspend and resume, the same path as
bb machine suspend and bb machine resume. What a pause keeps depends on the
provider: exe.dev keeps memory and disk, Modal snapshots the filesystem.
bb's idle pause and resuming on the next message keep working as before.
The action appears only for machines whose provider supports suspend. There
are no settings.

## Requirements

- bb 0.51 or later.
- A machine provider plugin with suspend support and its account, for
  example exe.dev VMs (an exe.dev account) or Modal sandboxes (a Modal
  account). Sandbox Power itself calls no external service.
