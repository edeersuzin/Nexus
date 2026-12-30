import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { expandAction, matchAsset, parseProvidersConfig } from './config'
import { parseGraphics, SPARSE_CATALOGS } from './graphics'

// the providers.json shipped with the launcher, not a sample
const real = parseProvidersConfig(readFileSync(join(__dirname, '../../../resources/providers/providers.json'), 'utf8'))
const byId = (id: string): (typeof real)[number] => real.find((p) => p.id === id)!
const ctx = (id: string): Parameters<typeof expandAction>[1] => ({
  game: 'D:\\Games\\GTA VI',
  exe: 'D:\\Games\\GTA VI\\game_scarlett_master.exe',
  port: `D:\\Ports\\${id}`,
  ports: 'D:\\Ports',
  appdata: 'C:\\Users\\me\\AppData\\Roaming',
  localappdata: 'C:\\Users\\me\\AppData\\Local'
})

describe.each([
  { id: 'tequila', exe: 'tequila', data: 'app.tequila.launcher', gpu: 'nvidia', web: ['https://github.com/recompdev/tequila'] },
  // still uses VODKA's own data folder, so the saves carry over
  { id: 'vodka-continued', exe: 'vodka-continued', data: 'app.skuza.vodka', gpu: null, web: ['https://git.gtahub.st/ClemEsBot1/vodka-continued', 'https://codefloe.com/ClemEsBot1/vodka-continued'] }
])('$id provider (real providers.json)', ({ id, exe, data, gpu, web }) => {
  const p = byId(id)

  it('downloads only the Windows zip, from the official addresses', () => {
    expect(p.gpu).toBe(gpu)
    expect(p.sources.map((s) => s.source.web)).toEqual(web)
    expect(matchAsset(p.asset, `${exe}-win64.zip`)).toBe(true)
    for (const other of ['SHA256SUMS.txt', 'vodka-win64.zip', 'vodka-continued-linux-x86_64.tar.gz', 'vodka-continued-native-test-2.zip']) expect(matchAsset(p.asset, other)).toBe(false)
  })

  it('opens its launcher with the game, the engine and the data folder set', () => {
    expect(p.play.map((a) => a.run)).toEqual([`{port}/${exe}-launcher.exe`])
    const step = expandAction(p.beforePlay[0], ctx(id))
    expect(step.ini).toMatchObject({
      format: 'json',
      file: `D:\\Ports\\${id}\\launcher-config.json`,
      set: {
        'paths.gameDir': 'D:\\Games\\GTA VI',
        'paths.larpExe': `D:\\Ports\\${id}\\${exe}.exe`,
        'paths.dataDir': `C:\\Users\\me\\AppData\\Roaming\\${data}\\data`,
        'paths.cacheDir': `D:\\Ports\\${id}\\cache`
      }
    })
    expect(p.setup).toEqual(p.beforePlay)
    expect(p.saves).toBe(`{appdata}/${data}/data/7952987A/saves`)
    expect(p.graphics).toBe(`{appdata}/${data}/data/7952987A/settings.ini`)
  })

  it('keeps settings, caches and runtimes on update', () => {
    for (const k of ['launcher-config.json', 'cache', 'D3D12', 'dlss', 'dlss-nr-compat', 'streamline', 'mfg', 'fsr', 'xess', 'mods', 'bindings.ini']) expect(p.preserve).toContain(k)
    // Tequila's native folder also holds files of the release: they must be replaced
    expect(p.preserve).not.toContain('native')
  })

  it('lists every graphics option of its catalog, the missing ones at default', () => {
    const catalog = SPARSE_CATALOGS[id]
    expect(new Set(catalog.map((o) => o.key)).size).toBe(catalog.length)
    expect(catalog.every((o) => o.label && o.values.length > 0 && o.values.every((v) => typeof v === 'string' && v))).toBe(true)
    expect(catalog.some((o) => o.key === 'resolution' || o.key.startsWith('controller_'))).toBe(false)
    const options = new Map(parseGraphics('[picture]\nupscaler = dlss\n', catalog, true).map((o) => [o.key, o]))
    expect(options.get('upscaler')?.value).toBe('dlss')
    expect(options.get('hdr')?.value).toBe('default')
    expect(options.get('first_person_fov')?.values).toContain('90')
  })
})
