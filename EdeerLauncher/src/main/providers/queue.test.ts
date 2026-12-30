/** A port picked while the game downloads waits for the game and is then installed once. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const paths = { root: '', userData: '' }
vi.mock('electron', () => ({
  app: {
    isPackaged: false,
    getPath: (name: string) => (name === 'home' ? paths.root : paths.userData),
    getAppPath: () => process.cwd()
  },
  net: { fetch: () => Promise.reject(new Error('offline in tests')) },
  screen: { getAllDisplays: () => [], getPrimaryDisplay: () => ({ size: { width: 1920, height: 1080 }, scaleFactor: 1 }) }
}))

const { ProviderManager } = await import('./provider-manager')

let ready: boolean

async function makeManager() {
  const pm = new ProviderManager({ gameDir: () => '', gameExe: () => '', gameReady: () => ready, onChange: () => undefined })
  await pm.reloadConfig()
  const install = vi.spyOn(pm, 'install').mockResolvedValue(undefined)
  return { pm, install }
}

beforeEach(() => {
  ready = false
  paths.root = mkdtempSync(join(tmpdir(), 'queue-'))
  paths.userData = join(paths.root, 'userData')
  mkdirSync(paths.userData, { recursive: true })
  writeFileSync(join(paths.userData, 'providers-state.json'), JSON.stringify({ portsDir: join(paths.root, 'ports'), installed: {} }))
})
afterEach(() => rmSync(paths.root, { recursive: true, force: true }))

it('waits for the game, survives a restart and installs only once', async () => {
  const first = await makeManager()
  first.pm.queue('clancy')
  await first.pm.installQueued()
  expect(first.install).not.toHaveBeenCalled()

  const { pm, install } = await makeManager()
  expect(pm.getState().queued).toBe('clancy')
  ready = true
  await Promise.all([pm.installQueued(), pm.installQueued()])
  expect(install.mock.calls).toEqual([['clancy', null]])
  expect(pm.getState()).toMatchObject({ queued: null, selected: 'clancy' })
  pm.dispose()
})

it('drops the pick, and shows on the port why it could not be installed', async () => {
  const { pm, install } = await makeManager()
  ready = true
  pm.queue('clancy')
  pm.queue(null)
  await pm.installQueued()
  expect(install).not.toHaveBeenCalled()

  install.mockRejectedValue(new Error('no space'))
  pm.queue('clancy')
  await pm.installQueued()
  expect(pm.getState().list.find((p) => p.id === 'clancy')!.error).toBe('no space')
  pm.dispose()
})

it('refuses an unknown port', async () => {
  const { pm } = await makeManager()
  expect(() => pm.queue('nope')).toThrow()
})
