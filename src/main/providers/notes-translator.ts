import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app } from 'electron'
import type { Locale } from '../../shared/i18n/locale'

type Cache = Record<string, string>

let cache: Cache | null = null
let pendingWrite: Promise<void> = Promise.resolve()

async function loadCache(): Promise<Cache> {
  if (cache) return cache
  try {
    cache = JSON.parse(await readFile(join(app.getPath('userData'), 'release-notes-translations.json'), 'utf8')) as Cache
  } catch {
    cache = {}
  }
  return cache
}

/** Keeps code, commands and URLs byte-for-byte intact while translating the surrounding Markdown. */
function protectTechnicalText(input: string): { text: string; restore: (value: string) => string } {
  const saved: string[] = []
  const text = input.replace(/```[\s\S]*?```|`[^`\n]+`|https?:\/\/[^\s)<>]+/g, (match) => {
    const token = `ZXQKEEP${saved.length}QXZ`
    saved.push(match)
    return token
  })
  return {
    text,
    restore: (value) => value.replace(/ZXQKEEP(\d+)QXZ/g, (token, index: string) => saved[Number(index)] ?? token)
  }
}

async function googleTranslate(input: string, target: Locale): Promise<string> {
  const protectedText = protectTechnicalText(input)
  const body = new URLSearchParams({
    client: 'gtx',
    sl: 'auto',
    tl: target === 'pt-BR' ? 'pt' : 'en',
    dt: 't',
    q: protectedText.text
  })
  const response = await fetch('https://translate.googleapis.com/translate_a/single', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body,
    signal: AbortSignal.timeout(20000)
  })
  if (!response.ok) throw new Error(`Google Translate returned HTTP ${response.status}`)
  const data = await response.json() as unknown
  if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Unexpected Google Translate response')
  const translated = (data[0] as unknown[]).map((part) =>
    Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''
  ).join('')
  if (!translated.trim()) throw new Error('Google Translate returned an empty translation')
  return protectedText.restore(translated)
}

/** Translates release notes to the launcher's selected language and caches the result locally. */
export async function translateReleaseNotes(notes: string, target: Locale): Promise<string> {
  const key = createHash('sha256').update(target).update('\0').update(notes).digest('hex')
  const translations = await loadCache()
  if (translations[key]) return translations[key]

  const translated = await googleTranslate(notes, target)
  translations[key] = translated
  pendingWrite = pendingWrite.then(async () => {
    const file = join(app.getPath('userData'), 'release-notes-translations.json')
    await mkdir(app.getPath('userData'), { recursive: true })
    await writeFile(file, JSON.stringify(translations), 'utf8')
  }).catch(() => undefined)
  await pendingWrite
  return translated
}
