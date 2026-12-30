import { useEffect } from 'react'
import { DownloadView } from './components/DownloadView'
import { ChangelogPopup } from './components/ChangelogPopup'
import { ProvidersPanel } from './components/ProvidersPanel'
import { SettingsDrawer } from './components/SettingsDrawer'
import { SupportPopup } from './components/SupportPopup'
import { TitleBar } from './components/TitleBar'
import { UpdateNotice } from './components/UpdateSection'
import { VerifyNotice } from './components/VerifyFiles'
import { connectLauncher, useLauncher } from './store/launcher'

export function App(): React.JSX.Element {
  const state = useLauncher((s) => s.state)
  const actionError = useLauncher((s) => s.actionError)

  useEffect(() => connectLauncher(), [])
  const ports = state?.phase === 'ready' && state.providers.list.length > 0
  const problems = [state?.planProblem, state?.providers.configError, actionError].filter(Boolean)

  return (
    <div className="palco" data-fase={state?.phase}>
      <TitleBar />
      {state && (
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
            {ports ? <ProvidersPanel state={state} /> : <DownloadView state={state} />}
          </main>
          <SettingsDrawer state={state} />
          {state.appUpdate.updatedFrom && <ChangelogPopup version={state.appUpdate.current} from={state.appUpdate.updatedFrom} changelogs={state.appUpdate.changelogs} />}
          {state.supportPopup && <SupportPopup />}
        </>
      )}
    </div>
  )
}
