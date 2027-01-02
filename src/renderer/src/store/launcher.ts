import { create } from 'zustand'
import { messages, setLocale, type Messages } from '@shared/i18n'
import type { InvokeChannel, InvokeMap, LauncherState, ProgressInfo } from '@shared/ipc'

/** Speed samples kept for the chart: about one per second. */
const SPEED_SAMPLES = 60

const PLAY_OPTIONS_KEY = 'play-options'

function readPlayOptions(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(PLAY_OPTIONS_KEY) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

interface LauncherStore {
  screen: 'ports' | 'servers'
  setScreen(screen: 'ports' | 'servers'): void
  chosenServer: string | null
  setChosenServer(id: string): void
  state: LauncherState | null
  /** progresso separado do estado: só quem lê progresso re-renderiza a cada tick */
  progress: ProgressInfo | null
  /** latest download speeds (bytes/s), oldest first */
  speeds: number[]
  /** chosen way to open each port (index in playOptions) */
  playOption: Record<string, number>
  setPlayOption(id: string, option: number): void
  drawerOpen: boolean
  actionError: string | null
  /** versão escolhida no seletor de cada provider (só da tela; o main não guarda) */
  chosenVersion: Record<string, string>
  setChosenVersion(id: string, tag: string): void
  setDrawer(open: boolean): void
  clearActionError(): void
  act<C extends InvokeChannel>(channel: C, ...args: InvokeMap[C]['args']): Promise<InvokeMap[C]['ret'] | undefined>
}

export const useLauncher = create<LauncherStore>((set) => ({
  screen: 'ports',
  setScreen: (screen) => set({ screen }),
  chosenServer: null,
  setChosenServer: (id) => set({ chosenServer: id }),
  state: null,
  progress: null,
  speeds: [],
  playOption: readPlayOptions(),
  setPlayOption: (id, option) =>
    set((s) => {
      const playOption = { ...s.playOption, [id]: option }
      localStorage.setItem(PLAY_OPTIONS_KEY, JSON.stringify(playOption))
      return { playOption }
    }),
  drawerOpen: false,
  actionError: null,
  chosenVersion: {},
  setChosenVersion: (id, tag) => set((s) => ({ chosenVersion: { ...s.chosenVersion, [id]: tag } })),
  setDrawer: (open) => set({ drawerOpen: open }),
  clearActionError: () => set({ actionError: null }),
  async act(channel, ...args) {
    set({ actionError: null })
    const r = await window.launcher.invoke(channel, ...args)
    if (!r.ok) {
      set({ actionError: r.error })
      return undefined
    }
    return r.data
  }
}))

/** Liga o store ao processo principal. Devolve a função de limpeza. */
export function connectLauncher(): () => void {
  const offState = window.launcher.on('state:changed', (state) => {
    applyLocale(state)
    useLauncher.setState({ state, progress: state.progress ?? useLauncher.getState().progress })
  })
  const offProgress = window.launcher.on('download:progress', (progress) =>
    useLauncher.setState((s) => ({
      progress,
      speeds: s.state?.phase === 'downloading' || s.state?.phase === 'verifying' ? [...s.speeds, progress.speed].slice(-SPEED_SAMPLES) : s.speeds
    }))
  )
  void refreshLauncherState()
  return () => {
    offState()
    offProgress()
  }
}

/** Busca o estado inicial e nunca deixa uma falha de IPC virar uma janela preta sem explicação. */
export async function refreshLauncherState(): Promise<void> {
  try {
    const r = await window.launcher.invoke('state:get')
    if (!r.ok) {
      useLauncher.setState({ actionError: `Falha ao carregar o NEXUS: ${r.error}` })
      return
    }
    applyLocale(r.data)
    useLauncher.setState({ state: r.data, progress: r.data.progress, actionError: null })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    useLauncher.setState({ actionError: `Não foi possível comunicar com o processo principal do NEXUS: ${detail}` })
  }
}

/** Idioma vem do main junto com o estado: formatadores (format.ts) e o <html lang> seguem. */
function applyLocale(state: LauncherState): void {
  setLocale(state.locale)
  document.documentElement.lang = state.locale
}

/** Textos no idioma da tela; o componente re-renderiza quando o idioma muda. */
export function useT(): Messages {
  return messages[useLauncher((s) => s.state?.locale ?? 'en')]
}
