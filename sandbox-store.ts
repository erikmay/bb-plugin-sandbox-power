export type MachinePhase = "active" | "creating" | "destroyed" | "removing" | "resuming" | "suspended" | "suspending"

export interface Sandbox {
  hostId: string
  name: string
  phase: MachinePhase
}

/** A thread on screen and its environment, as bb hands them to `useData`. */
export interface ThreadEnvironment {
  threadId: string
  environmentId: string | null
}

export interface SandboxSdk {
  hosts: {
    list(): Promise<
      ReadonlyArray<{
        id: string
        name: string
        machineProviderId: string | null
        lifecycle: { phase: MachinePhase }
      }>
    >
    experimental_listProviders(): Promise<ReadonlyArray<{ id: string; supportsSuspend: boolean }>>
  }
  environments: { get(args: { environmentId: string }): Promise<{ hostId: string }> }
}

export interface Clock {
  now(): number
  setInterval(callback: () => void, ms: number): unknown
  clearInterval(handle: unknown): void
}

export const HOST_POLL_MS = 5_000
export const UNRESOLVED_RETRY_MS = 5_000
export const UNRESOLVED_GIVE_UP_MS = 10 * 60_000

const activeIntervals = new Map<unknown, ReturnType<typeof setInterval>>()

const systemClock: Clock = {
  now: () => Date.now(),
  setInterval: (callback, ms) => {
    const handle = setInterval(callback, ms)
    activeIntervals.set(handle, handle)
    return handle
  },
  clearInterval: (handle) => {
    const timer = activeIntervals.get(handle)
    if (timer !== undefined) {
      clearInterval(timer)
      activeIntervals.delete(handle)
    }
  }
}

/**
 * One shared view of which visible threads run on a suspendable machine.
 *
 * Thread actions call `useData` once per registration, so every registration
 * shares this store instead of polling and fetching on its own. bb passes
 * each thread's environment to `useData`, so a thread without one yet (still
 * provisioning) shows up as soon as bb reports it. Each environment's machine
 * is looked up once; a lookup that fails is tried again every
 * UNRESOLVED_RETRY_MS, for at most UNRESOLVED_GIVE_UP_MS.
 */
export class SandboxStore {
  private readonly sdk: SandboxSdk
  private readonly clock: Clock
  private readonly threadEnvironments = new Map<string, string>()
  private readonly environmentHosts = new Map<string, { hostId: string | null; at: number; firstAt: number }>()
  private readonly inFlight = new Set<string>()
  private readonly listeners = new Set<() => void>()
  private hosts = new Map<string, Sandbox>()
  private snapshotValue: ReadonlyMap<string, Sandbox> = new Map()
  private timer: unknown = null

  constructor(sdk: SandboxSdk, clock: Clock = systemClock) {
    this.sdk = sdk
    this.clock = clock
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    if (this.listeners.size === 1) {
      void this.refresh()
      this.timer = this.clock.setInterval(() => void this.refresh(), HOST_POLL_MS)
    }
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0 && this.timer !== null) {
        this.clock.clearInterval(this.timer)
        this.timer = null
      }
    }
  }

  snapshot = (): ReadonlyMap<string, Sandbox> => this.snapshotValue

  request(threads: readonly ThreadEnvironment[]): void {
    for (const { threadId, environmentId } of threads) {
      if (environmentId === null) this.threadEnvironments.delete(threadId)
      else this.threadEnvironments.set(threadId, environmentId)
    }
    this.publish()
    void this.resolveEnvironments()
  }

  async refresh(): Promise<void> {
    try {
      const [hosts, providers] = await Promise.all([this.sdk.hosts.list(), this.sdk.hosts.experimental_listProviders()])
      const suspendable = new Set(providers.filter((p) => p.supportsSuspend).map((p) => p.id))
      this.hosts = new Map(
        hosts
          .filter((host) => host.machineProviderId !== null && suspendable.has(host.machineProviderId))
          .map((host) => [host.id, { hostId: host.id, name: host.name, phase: host.lifecycle.phase }])
      )
    } catch {
      return
    }
    this.publish()
    await this.resolveEnvironments()
  }

  private async resolveEnvironments(): Promise<void> {
    const now = this.clock.now()
    const missing = [...new Set(this.threadEnvironments.values())].filter((id) => {
      if (this.inFlight.has(id)) return false
      const known = this.environmentHosts.get(id)
      return (
        known === undefined ||
        (known.hostId === null && now - known.at >= UNRESOLVED_RETRY_MS && now - known.firstAt < UNRESOLVED_GIVE_UP_MS)
      )
    })
    if (missing.length === 0) return
    for (const id of missing) this.inFlight.add(id)
    await Promise.all(
      missing.map(async (environmentId) => {
        let hostId: string | null = null
        try {
          hostId = (await this.sdk.environments.get({ environmentId })).hostId
        } catch {
          hostId = null
        } finally {
          const firstAt = this.environmentHosts.get(environmentId)?.firstAt ?? this.clock.now()
          this.environmentHosts.set(environmentId, { hostId, at: this.clock.now(), firstAt })
          this.inFlight.delete(environmentId)
        }
      })
    )
    this.publish()
  }

  private publish(): void {
    const next = new Map<string, Sandbox>()
    for (const [threadId, environmentId] of this.threadEnvironments) {
      const hostId = this.environmentHosts.get(environmentId)?.hostId ?? null
      const sandbox = hostId === null ? undefined : this.hosts.get(hostId)
      if (sandbox !== undefined) next.set(threadId, sandbox)
    }
    if (sameSnapshot(next, this.snapshotValue)) return
    this.snapshotValue = next
    for (const listener of this.listeners) listener()
  }
}

function sameSnapshot(a: ReadonlyMap<string, Sandbox>, b: ReadonlyMap<string, Sandbox>): boolean {
  if (a.size !== b.size) return false
  for (const [key, value] of a) {
    const other = b.get(key)
    if (other === undefined || other.hostId !== value.hostId || other.name !== value.name || other.phase !== value.phase) {
      return false
    }
  }
  return true
}
