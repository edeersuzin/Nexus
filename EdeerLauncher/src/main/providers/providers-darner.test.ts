import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { expandAction, expandTokens, matchAsset, parseProvidersConfig } from './config'
import { isArchiveName } from './extract'

// the providers.json shipped with the launcher, not a sample
const real = parseProvidersConfig(readFileSync(join(__dirname, '../../../resources/providers/providers.json'), 'utf8'))
const darner = real.find((p) => p.id === 'darner')!
const ctx = { game: 'D:\\Games\\GTA VI', exe: 'D:\\Games\\GTA VI\\game_scarlett_master.exe', port: 'D:\\Ports\\darner', ports: 'D:\\Ports', appdata: 'C:\\Users\\me\\AppData\\Roaming', localappdata: 'C:\\Users\\me\\AppData\\Local' }

describe('Darner provider (real providers.json)', () => {
  it('installs the lone darner.exe from GTAHub, on any graphics card', () => {
    expect(darner.gpu).toBeNull()
    expect(darner.sources.map((s) => [s.source.kind, s.source.web])).toEqual([['gitea', 'https://git.gtahub.st/TrustNo1/Darner']])
    expect(matchAsset(darner.asset, 'darner.exe')).toBe(true)
    expect(isArchiveName('darner.exe')).toBe(false)
  })

  it('plays the game from its own folder, with the menu\'s console or a chosen one', () => {
    const plays = darner.play.map((a) => expandAction(a, ctx))
    expect(plays.map((a) => a.args)).toEqual([
      ['run', ctx.exe, '--execute'],
      ['run', ctx.exe, '--execute', '--console', 'series-x'],
      ['run', ctx.exe, '--execute', '--console', 'series-s']
    ])
    for (const a of plays) {
      expect(a.run).toBe('D:\\Ports\\darner/darner.exe')
      expect(a.env).toEqual({ DARNER_GAME_DIR: ctx.game })
      // Darner asks about missing files and reports errors there
      expect(a.console).toBe(true)
    }
  })

  it('prepares each card with its own files; refusing any step does not stop the install', () => {
    expect(darner.setup.map((s) => [s.args[0], s.gpu, s.admin])).toEqual([
      ['get-dlss', 'nvidia', false],
      ['get-fsr', 'amd', false],
      ['nv-profile', 'nvidia', true]
    ])
    expect(darner.setup.every((s) => s.optional && s.once)).toBe(true)
  })

  it('finds saves (with storage) and settings where Darner keeps them', () => {
    expect(expandTokens(darner.saves!, ctx)).toBe('C:\\Users\\me\\AppData\\Local/darner/data/7952987A/saves')
    expect(darner.savesWith).toEqual(['storage'])
    expect(expandTokens(darner.graphics!, ctx)).toBe('C:\\Users\\me\\AppData\\Local/darner/data/7952987A/settings.ini')
  })
})
