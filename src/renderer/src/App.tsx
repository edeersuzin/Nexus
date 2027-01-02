import { useEffect } from 'react'
import { DownloadView } from './components/DownloadView'
import { ChangelogPopup } from './components/ChangelogPopup'
import { ProvidersPanel } from './components/ProvidersPanel'
import { ServersPanel } from './components/ServersPanel'
import { SettingsDrawer } from './components/SettingsDrawer'
import { SupportPopup } from './components/SupportPopup'
import { TitleBar } from './components/TitleBar'
import { UpdateNotice } from './components/UpdateSection'
import { VerifyNotice } from './components/VerifyFiles'
import { connectLauncher, refreshLauncherState, useLauncher } from './store/launcher'

export function App(): React.JSX.Element {
  const state = useLauncher((s) => s.state)
  const actionError = useLauncher((s) => s.actionError)
  const screen = useLauncher((s) => s.screen)

  useEffect(() => connectLauncher(), [])
  const ports = state?.phase === 'ready' && state.providers.list.length > 0
  const problems = [state?.planProblem, state?.providers.configError, actionError].filter(Boolean)

  return (
    <div className="palco" data-fase={state?.phase}>
      <TitleBar screens={ports} />
      {state ? (
        <>
          <main className="cena">
            <div className="notices">
              {problems.map((text) => (
                <p key={text} className="aviso" role="alert">
                  {text}
                </p>
              ))}
              <UpdateNotice state={state} />
              <VerifyNotice state={state} />
            </div>
            {!ports ? <DownloadView state={state} /> : screen === 'servers' ? <ServersPanel /> : <ProvidersPanel state={state} />}
          </main>
          <SettingsDrawer state={state} />
          {state.appUpdate.updatedFrom && <ChangelogPopup version={state.appUpdate.current} from={state.appUpdate.updatedFrom} changelogs={state.appUpdate.changelogs} />}
          {state.supportPopup && <SupportPopup />}
        </>
      ) : (
        <main className="cena startup-error">
          <div className="notices">
            <h2>NEXUS não conseguiu iniciar</h2>
            <p className="aviso" role="alert">{actionError ?? 'Aguardando resposta do processo principal...'}</p>
            <button className="botao cta" type="button" onClick={() => void refreshLauncherState()}>
              Tentar novamente
            </button>
          </div>
        </main>
      )}
    </div>
  )
}
