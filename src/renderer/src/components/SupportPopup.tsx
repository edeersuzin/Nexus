import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useLauncher, useT } from '../store/launcher'

/** Convite para apoiar o projeto: abre uma vez por abertura do launcher e fecha por Esc, X ou "Agora não". */
export function SupportPopup(): React.JSX.Element | null {
  const act = useLauncher((s) => s.act)
  const [open, setOpen] = useState(true)
  const [disablePermanently, setDisablePermanently] = useState(false)
  const ctaRef = useRef<HTMLButtonElement>(null)
  const t = useT()
  const dismiss = (): void => {
    setOpen(false)
    if (disablePermanently) void act('settings:setSupportDisabled', true)
  }

  useEffect(() => {
    if (!open) return
    ctaRef.current?.focus()
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null
  return (
    <div className="popup-escrim" onClick={dismiss}>
      <div className="popup" role="dialog" aria-modal="true" aria-labelledby="popup-titulo" onClick={(e) => e.stopPropagation()}>
        <button className="botao-janela popup__fechar" aria-label={t.launcher.supportLater} onClick={() => setOpen(false)}>
          <X size={16} strokeWidth={1.75} />
        </button>
        <h2 id="popup-titulo" className="gaveta__titulo">
          {t.launcher.supportTitle}
        </h2>
        <p className="popup__texto">{t.launcher.supportBody}</p>
        <p className="nota popup__aviso">{t.launcher.disclaimer}</p>
        <label className="caixa popup__nao-mostrar">
          <input type="checkbox" checked={disablePermanently} onChange={(e) => setDisablePermanently(e.target.checked)} />
          {t.launcher.supportNeverShow}
        </label>
        <div className="popup__acoes">
          <button
            ref={ctaRef}
            className="cta"
            onClick={dismiss}
          >
            {t.launcher.supportLink}
          </button>
          <button className="botao-texto" onClick={() => {
              setOpen(false)
              if (disablePermanently) void act('settings:setSupportDisabled', true)
              else void act('settings:setSupportHidden', true)
            }}>
            {t.launcher.supportLater}
          </button>
        </div>
      </div>
    </div>
  )
}
