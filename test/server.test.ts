import path from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, describe, expect, it } from "vitest"
import { createFakePluginHost, experimental_scanPublicSdkOnly } from "@get-bb/plugin-sdk/testing"
import plugin from "../server.js"

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

describe("sandbox-power backend", () => {
  const disposers: Array<() => Promise<void>> = []

  afterEach(async () => {
    while (disposers.length > 0) {
      await disposers.pop()?.()
    }
  })

  it("registers cleanly and logs startup", async () => {
    const { bb, harness } = createFakePluginHost({ pluginId: "sandbox-power" })
    disposers.push(() => harness.lifecycle.dispose())
    plugin(bb)
    expect(harness.inspection.logEntries.some((entry) => entry.message === "loaded")).toBe(true)
  })

  it("imports only public SDK surfaces", () => {
    const scan = experimental_scanPublicSdkOnly(packageRoot, {
      allow: [/^vite-plus$/, /^vitest(\/|$)/, /^react$/]
    })
    expect(scan.violations).toEqual([])
    expect(scan.privateDependencies).toEqual([])
  })
})
