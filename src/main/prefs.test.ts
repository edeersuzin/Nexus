import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ app: { getPath: () => '' } }))

const { DEFAULT_PREFS, parsePrefs } = await import('./prefs')

describe('prefs', () => {
  it('closes nothing on play by default', () => {
    expect(DEFAULT_PREFS.closeOnPlay).toBe(false)
    expect(DEFAULT_PREFS.supportHiddenVersion).toBeNull()
    expect(DEFAULT_PREFS.supportPopupDisabled).toBe(false)
    expect(parsePrefs('{}').closeOnPlay).toBe(false)
    expect(parsePrefs('{}').supportHiddenVersion).toBeNull()
    expect(parsePrefs('{}').supportPopupDisabled).toBe(false)
  })

  it('reads closeOnPlay only when it is exactly true', () => {
    expect(parsePrefs('{"closeOnPlay":true}').closeOnPlay).toBe(true)
    expect(parsePrefs('{"closeOnPlay":false}').closeOnPlay).toBe(false)
    expect(parsePrefs('{"closeOnPlay":"true"}').closeOnPlay).toBe(false)
    expect(parsePrefs('{"closeOnPlay":1}').closeOnPlay).toBe(false)
  })

  it('persists the permanent support popup opt-out only when exactly true', () => {
    expect(parsePrefs('{\"supportPopupDisabled\":true}').supportPopupDisabled).toBe(true)
    expect(parsePrefs('{\"supportPopupDisabled\":false}').supportPopupDisabled).toBe(false)
    expect(parsePrefs('{\"supportPopupDisabled\":\"true\"}').supportPopupDisabled).toBe(false)
  })

  it('keeps the support popup hidden only for the exact dismissed version', () => {
    expect(parsePrefs('{\"supportHiddenVersion\":\"1.0.8\"}').supportHiddenVersion).toBe('1.0.8')
    expect(parsePrefs('{\"supportHiddenVersion\":4}').supportHiddenVersion).toBeNull()
  })

  it('falls back to the defaults on a broken or empty file', () => {
    expect(parsePrefs('not json')).toEqual(DEFAULT_PREFS)
    expect(parsePrefs('')).toEqual(DEFAULT_PREFS)
    expect(parsePrefs('null')).toEqual(DEFAULT_PREFS)
  })
})
