import { useEffect, useState } from 'react'
import { Check, Download, FolderOpen, FolderSearch, Pause, Play, RotateCcw, X } from 'lucide-react'
import { formatBytes, formatEta, formatPercent, formatSpeed } from '@shared/format'
import type { DiskInfo, LauncherState, Phase, ProviderInfo, StepInfo } from '@shared/ipc'
import { useLauncher, useT } from '../store/launcher'
import { Mark } from './Mark'
import { PortIcon } from './PortIcon'
import { ProgressTimeline } from './ProgressTimeline'
import { SpeedLimitSelect } from './SpeedLimitSelect'
import { Tabular } from './Tabular'

/*
 * Everything before the port list: getting the game (or checking and repairing it). The VI mark is the
 * gauge; the same place on the right always holds the one action that makes sense now.
 */

/** Ports offered before "See all ports": one row. */
const PORTS_SHOWN = 5

function stepsFraction(steps: StepInfo[]): number {
  if (steps.length === 0) return 1
  const sum = steps.reduce((acc, s) => acc + (s.status === 'done' ? 1 : s.status === 'running' ? (s.fraction ?? 0) : 0), 0)
  return sum / steps.length
}

function MainAction({ state }: { state: LauncherState }): React.JSX.Element | null {
  const act = useLauncher((s) => s.act)
  const [busy, setBusy] = useState(false)
  const t = useT().launcher
  // busy = ignores a double click without changing the look (the new state arrives from main right after)
  const run = (fn: () => Promise<unknown>) => async () => {
    if (busy) return
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }
  const common = { className: 'cta', 'aria-busy': busy || undefined }
  switch (state.phase) {
    case 'unconfigured':
      return (
        <button {...common} disabled title={t.unconfiguredTitle}>
          {t.unavailable}
        </button>
      )
    case 'idle':
      return (
        <button {...common} onClick={run(() => act('download:start'))}>
          <Download size={20} strokeWidth={2} aria-hidden="true" /> {t.install}
        </button>
      )
    case 'resolving':
    case 'downloading':
      return (
        <button {...common} onClick={run(() => act('download:pause'))}>
          <Pause size={20} strokeWidth={2} aria-hidden="true" /> {t.pause}
        </button>
      )
    case 'paused':
      return (
        <button {...common} onClick={run(() => act('download:resume'))}>
          <Play size={20} strokeWidth={2} aria-hidden="true" /> {t.resume}
        </button>
      )
    case 'ready':
      return (
        <button {...common} onClick={run(() => act('game:play'))}>
          <Play size={20} strokeWidth={2} aria-hidden="true" /> {t.play}
        </button>
      )
    case 'error':
      return (
        <button {...common} onClick={run(() => act('download:start'))}>
          <RotateCcw size={20} strokeWidth={2} aria-hidden="true" /> {t.retry}
        </button>
      )
    // nothing to click: it ends by itself
    case 'postInstall':
    case 'verifying':
      return null
  }
}

/** Cancelling deletes what was downloaded: asks for a second click instead of opening a dialog. */
function CancelButton({ destructive = true, label }: { destructive?: boolean; label?: string }): React.JSX.Element {
  const act = useLauncher((s) => s.act)
  const [armed, setArmed] = useState(false)
  const t = useT().launcher
  useEffect(() => {
    if (!armed) return
    const timer = setTimeout(() => setArmed(false), 4000)
    return () => clearTimeout(timer)
  }, [armed])
  return (
    <button
      className="botao-texto"
      data-perigo={armed || undefined}
      onClick={() => {
        if (destructive && !armed) return setArmed(true)
        setArmed(false)
        void act('download:cancel')
      }}
    >
      {armed ? t.cancelConfirm : (label ?? t.cancel)}
    </button>
  )
}

function SecondaryAction({ phase, repairing }: { phase: Phase; repairing: boolean }): React.JSX.Element | null {
  const act = useLauncher((s) => s.act)
  const t = useT().launcher
  switch (phase) {
    case 'postInstall':
      return <CancelButton destructive={false} />
    case 'verifying':
      return (
        <button className="botao-texto" onClick={() => void act('game:verifyCancel')}>
          <X size={16} strokeWidth={2} aria-hidden="true" /> {t.stopCheck}
        </button>
      )
    case 'ready':
      return (
        <button className="botao-texto" onClick={() => void act('game:openFolder')}>
          <FolderOpen size={16} strokeWidth={2} aria-hidden="true" /> {t.openGameFolder}
        </button>
      )
    case 'idle':
    case 'unconfigured':
      return (
        <button className="botao-texto" onClick={() => void act('game:locate')}>
          <FolderSearch size={16} strokeWidth={2} aria-hidden="true" /> {t.haveGame}
        </button>
      )
    default:
      // stopping a repair keeps the game (it only runs the install steps again)
      return repairing ? <CancelButton destructive={false} label={t.stopRepair} /> : <CancelButton />
  }
}

/** Game folder and what the download does to that disk. */
function FolderCard({ state }: { state: LauncherState }): React.JSX.Element {
  const act = useLauncher((s) => s.act)
  const t = useT().launcher
  const [disk, setDisk] = useState<DiskInfo | null>(null)
  useEffect(() => {
    let live = true
    void act('download:disk').then((d) => live && setDisk(d ?? null))
    return () => {
      live = false
    }
  }, [act, state.installDir])
  const size = state.size?.bytes ?? 0
  const share = (bytes: number): string => `${Math.min(100, (bytes / (disk?.totalBytes || 1)) * 100)}%`
  const left = disk ? disk.freeBytes - size : 0
  return (
    <section className="card folder-card">
      <div className="folder-card__top">
        <div className="folder-card__path">
          <span className="rotulo">{t.gameFolder}</span>
          <p title={state.installDir}>{state.installDir}</p>
        </div>
        <button className="botao" onClick={() => void act('download:chooseDir')}>
          {t.changeFolder}
        </button>
      </div>
      {disk && size > 0 && (
        <>
          <div className="disk" aria-hidden="true">
            <span className="disk__used" style={{ width: share(disk.totalBytes - disk.freeBytes) }} />
            <span className="disk__game" style={{ width: share(Math.min(size, disk.freeBytes)) }} />
          </div>
          <ul className="disk-legend">
            <li data-part="used">{t.diskUsed(formatBytes(disk.totalBytes - disk.freeBytes))}</li>
            <li data-part="game">{t.diskGame(`${state.size!.exact ? '' : '~'}${formatBytes(size)}`)}</li>
            <li data-part="left">{left >= 0 ? t.diskLeft(formatBytes(left)) : t.diskShort(formatBytes(-left))}</li>
          </ul>
        </>
      )}
    </section>
  )
}

const CHART_H = 84

/** Download speed over the last minute, with the limit next to it. */
function SpeedCard({ state }: { state: LauncherState }): React.JSX.Element {
  const progress = useLauncher((s) => s.progress)
  const speeds = useLauncher((s) => s.speeds)
  const t = useT().launcher
  const moving = state.phase === 'downloading' || state.phase === 'verifying'
  const top = Math.max(1, ...speeds) * 1.2
  const step = speeds.length > 1 ? 100 / (speeds.length - 1) : 100
  const line = speeds.map((v, i) => `${(i * step).toFixed(2)},${(CHART_H - (v / top) * CHART_H).toFixed(1)}`).join(' ')
  const now = progress && moving ? formatSpeed(progress.speed) : t.stopped
  return (
    <section className="card">
      <div className="speed__top">
        <div>
          <span className="rotulo">{t.speed}</span>
          <p className="speed__now num">
            <Tabular text={now} />
          </p>
        </div>
        {state.phase !== 'verifying' && (
          <label className="speed__limit">
            {t.limit}
            <SpeedLimitSelect id="limite-download" value={state.speedLimitKiB} />
          </label>
        )}
      </div>
      <div
        className="speed__plot"
        data-idle={!moving || undefined}
        role="img"
        aria-label={speeds.length > 0 ? t.speedAria(formatSpeed(Math.min(...speeds)), formatSpeed(Math.max(...speeds)), now) : now}
      >
        {speeds.length > 1 && (
          <>
            <svg width="100%" height={CHART_H} viewBox={`0 0 100 ${CHART_H}`} preserveAspectRatio="none">
              <polygon points={`0,${CHART_H} ${line} 100,${CHART_H}`} />
              <polyline points={line} vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="speed__hits">
              {speeds.map((v, i) => (
                <span key={i} className="speed__hit" data-side={i * 2 < speeds.length ? 'left' : 'right'}>
                  <b>
                    {formatSpeed(v)} <small>{i === speeds.length - 1 ? t.now : t.secondsAgo(speeds.length - 1 - i)}</small>
                  </b>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="speed__axis nota">
        <span>{speeds.length > 1 ? t.secondsAgo(speeds.length - 1) : ''}</span>
        <span>{state.phase === 'downloading' && progress ? t.peers(progress.peers) : ''}</span>
        <span>{speeds.length > 1 ? t.now : ''}</span>
      </div>
    </section>
  )
}

/** What is left before playing: the install steps and, at the end, the port. */
function StepsCard({ state, port }: { state: LauncherState; port: ProviderInfo | null | undefined }): React.JSX.Element {
  const progress = useLauncher((s) => s.progress)
  const t = useT().launcher
  const downloading = state.phase !== 'postInstall'
  return (
    <section className="card">
      <h2 className="card__title">{t.stepsTitle}</h2>
      <ol className="passos">
        {(state.steps.length > 0 ? state.steps : [{ id: 'game', label: t.install, status: 'pending' as const }]).map((s: StepInfo, i) => {
          // the game download itself is the first step: it only gets a status once the steps start running
          const status = downloading && i === 0 ? 'running' : s.status
          const fraction = downloading && i === 0 ? progress?.fraction : s.fraction
          return (
            <li key={s.id} className="passo" data-status={status}>
              <span className="passo__icone" aria-hidden="true">
                {status === 'done' && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="passo__nome">{s.label}</span>
              <span className="nota num">
                {status === 'done'
                  ? t.stepDone
                  : status !== 'running'
                    ? ''
                    : s.searching
                      ? t.searchingFiles
                      : fraction !== undefined
                        ? `${formatPercent(fraction)}%`
                        : t.stepNow}
              </span>
            </li>
          )
        })}
        {port !== undefined && (
          <li className="passo" data-status="pending">
            <span className="passo__icone" aria-hidden="true" />
            <span className="passo__nome">{port ? t.stepPort(port.name) : t.stepPickPort}</span>
          </li>
        )}
      </ol>
    </section>
  )
}

/** Pick a port during the download: it installs by itself at the end. */
function PortPicks({ state, picked }: { state: LauncherState; picked: ProviderInfo | null }): React.JSX.Element {
  const act = useLauncher((s) => s.act)
  const t = useT().launcher
  const [all, setAll] = useState(false)
  const { list } = state.providers
  const first = list.slice(0, PORTS_SHOWN)
  // the picked one stays in view even when it is not among the first
  const shown = all ? list : picked && !first.includes(picked) ? [picked, ...first.slice(0, PORTS_SHOWN - 1)] : first
  return (
    <section className="picks">
      <div className="picks__top">
        <h2 className="card__title">{picked ? t.pickedTitle : t.pickTitle}</h2>
        <span className="nota">{picked ? t.pickedHint(picked.name) : t.pickHint}</span>
        {list.length > PORTS_SHOWN && (
          <button className="botao-texto link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? t.seeFewerPorts : t.seeAllPorts}
          </button>
        )}
      </div>
      <div className="picks__grid">
        {shown.map((p) => (
          <button
            key={p.id}
            className="pick"
            aria-pressed={p === picked}
            title={p.description || undefined}
            onClick={() => void act('provider:queue', p === picked ? null : p.id)}
          >
            <PortIcon p={p} size={48} />
            <span className="pick__text">
              <span className="pick__name">{p.name}</span>
              {(p === picked || p.portwatch?.recommended || p.activity?.recommended) && (
                <span className="nota">{p === picked ? t.picked : <RecommendedLabel />}</span>
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

function RecommendedLabel(): React.JSX.Element {
  return <>{useT().providers.pwRecommended}</>
}

function StartView({ state }: { state: LauncherState }): React.JSX.Element {
  const t = useT()
  const size = state.size ? t.app.sizeApprox(formatBytes(state.size.bytes), state.size.exact) : null
  return (
    <>
      <div className="start__top">
        <div>
          <h1 className="titulo-jogo">{t.launcher.heading[state.phase]}</h1>
          <p className="subtitulo">
            {state.phase === 'unconfigured' ? t.app.unconfigured : size ? t.app.readyToInstallSize(size) : t.app.readyToInstall}
          </p>
        </div>
        <Mark height={176} fraction={0} />
      </div>
      <FolderCard state={state} />
      <div className="start__actions">
        <MainAction state={state} />
        <SecondaryAction phase={state.phase} repairing={false} />
      </div>
    </>
  )
}

function RunView({ state }: { state: LauncherState }): React.JSX.Element {
  const progress = useLauncher((s) => s.progress)
  const t = useT()
  const { phase, steps, verify, providers } = state
  const started = progress !== null && progress.totalBytes > 0
  const finished = phase === 'ready' || phase === 'postInstall'
  const fraction = phase === 'ready' ? 1 : phase === 'postInstall' ? stepsFraction(steps) : (progress?.fraction ?? 0)
  const showPct = !finished && phase !== 'resolving' && started
  // ports are offered only while there is none: checking or repairing the game does not ask again
  const offer = phase !== 'ready' && phase !== 'verifying' && !verify.repairing && providers.list.length > 0 && !providers.list.some((p) => p.installed)
  const picked = providers.list.find((p) => p.id === providers.queued) ?? null
  const running = steps.find((s) => s.status === 'running')

  const subtitle = {
    unconfigured: '',
    idle: '',
    resolving: t.app.resolving,
    downloading: t.launcher.canMinimize,
    paused: verify.repairing ? t.app.repairPaused(null) : t.app.paused,
    postInstall: running ? `${running.label}.` : t.app.finishing,
    ready: state.adopted ? t.app.usingGameIn(state.installDir) : t.app.installedIn(state.installDir),
    verifying: t.launcher.verifyNote,
    error: state.error ?? t.app.downloadStopped
  }[phase]

  return (
    <>
      <div className="run__top">
        <Mark height={176} fraction={phase === 'postInstall' ? 1 : fraction} />
        <div className="run__text">
          <h1 className="titulo-jogo" data-small={showPct || undefined}>
            {verify.repairing && phase === 'downloading' ? t.launcher.repairingHeading : t.launcher.heading[phase]}
          </h1>
          {showPct && (
            <p className="numero-grande num">
              <Tabular text={`${formatPercent(fraction)}%`} />
            </p>
          )}
          <p className="subtitulo" role={phase === 'error' ? 'alert' : undefined}>
            {subtitle}
          </p>
        </div>
        <div className="run__actions">
          <MainAction state={state} />
          <SecondaryAction phase={phase} repairing={verify.repairing} />
        </div>
      </div>
      {phase !== 'ready' && (
        <>
          <ProgressTimeline fraction={fraction} indeterminate={phase === 'resolving'} label={t.launcher.progressAria(t.launcher.phase[phase])} />
          {showPct && (
            <div className="run__amount num">
              <span className="download-amount">
                {t.launcher.downloadedOf(formatBytes(progress!.completedBytes), formatBytes(progress!.totalBytes))}
              </span>
              <span>
                {phase === 'downloading' || phase === 'verifying'
                  ? t.launcher.timeLeft(formatEta(progress!.eta))
                  : t.launcher.bytesLeft(formatBytes(progress!.totalBytes - progress!.completedBytes))}
              </span>
            </div>
          )}
          <div className="run__cards">
            {phase !== 'postInstall' && (phase !== 'error' || started) && <SpeedCard state={state} />}
            {phase !== 'verifying' && (steps.length > 0 || offer) && <StepsCard state={state} port={offer ? picked : undefined} />}
          </div>
          {offer && <PortPicks state={state} picked={picked} />}
        </>
      )}
    </>
  )
}

export function DownloadView({ state }: { state: LauncherState }): React.JSX.Element {
  const t = useT()
  const start = state.phase === 'idle' || state.phase === 'unconfigured'
  return (
    <section className="comando game" aria-label={t.launcher.commandAria}>
      <div className="game__page">{start ? <StartView state={state} /> : <RunView state={state} />}</div>
    </section>
  )
}
