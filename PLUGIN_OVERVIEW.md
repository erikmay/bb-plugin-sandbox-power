Pause the sandbox machine a thread runs on when you step away, and resume it from the same thread.

## What you get

- A **Pause sandbox** / **Resume sandbox** button in the open thread's header
  when the thread runs on a machine whose provider supports suspend, such as
  an exe.dev VM or a Modal sandbox.
- The same action in every thread menu: the header menu, the sidebar row
  menu and the right-click menu.
- Pausing is disabled while the thread's agent is working, because bb would
  refuse it. A failed pause or resume shows bb's error toast with the
  server's reason.

## How it works

The action calls bb's own machine suspend and resume, the same path as
`bb machine suspend` and `bb machine resume`. What a pause keeps depends on
the provider: exe.dev keeps memory and disk, Modal snapshots the filesystem.
bb's idle pause and resuming on the next message keep working as before.
Threads on your own computer, or on machines that cannot be suspended, show
no action. There are no settings.

## Requirements

- bb 0.51 or later.
- A machine provider plugin with suspend support and its account, for
  example exe.dev VMs or Modal sandboxes. Sandbox Power itself calls no
  external service.
