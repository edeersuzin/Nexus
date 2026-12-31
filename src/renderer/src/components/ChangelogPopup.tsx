import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Check, Gamepad2, Gauge, HardDrive, Palette, RefreshCw, ShieldCheck, X } from 'lucide-react'

const STORAGE_KEY = 'nexus-changelog-seen'

const groups = [
  {
    title: 'Downloads inteligentes',
    description: 'Instale seu jogo com acompanhamento em tempo real.',
    items: [
      'Download por torrent com velocidade, progresso, peers e estimativa de tempo.',
      'Limite de velocidade configurável e opção de pausar e continuar.',
      'Verificação dos arquivos e reparo do que estiver faltando ou danificado.'
    ],
    icon: ArrowDownToLine
  },
  {
    title: 'Ports e versões',
    description: 'Gerencie diferentes versões e opções em um só lugar.',
    items: [
      'Catálogo de ports com instalação, atualização, remoção e inicialização.',
      'Consulta de versões e changelogs publicados pelos próprios projetos.',
      'Suporte a versões estáveis e pré-lançamentos, com seleção da versão desejada.'
    ],
    icon: Gamepad2
  },
  {
    title: 'Configurações e desempenho',
    description: 'Ajuste sua experiência sem precisar procurar cada arquivo.',
    items: [
      'Leitura e edição das opções gráficas disponibilizadas por cada port.',
      'Perfis gráficos que podem ser aplicados entre ports compatíveis.',
      'Informações de compatibilidade e estimativas de desempenho do hardware.'
    ],
    icon: Gauge
  },
  {
    title: 'Saves e segurança',
    description: 'Mais controle sobre seus arquivos e instalações.',
    items: [
      'Backup, restauração e transferência de saves entre ports compatíveis.',
      'Verificação de integridade antes de jogar ou reparar arquivos.',
      'Atualização automática do próprio NEXUS, com validação SHA-256 quando disponível.'
    ],
    icon: ShieldCheck
  },
  {
    title: 'Personalização',
    description: 'Um launcher organizado do seu jeito.',
    items: [
      'Escolha de idioma e preferências de inicialização.',
      'Gerenciamento das pastas de instalação e dos ports.',
      'Interface escura com identidade visual NEXUS.'
    ],
    icon: Palette
  }
]

export function ChangelogPopup({ version, from, changelogs }: { version: string; from: string; changelogs: { version: string; notes: string }[] }): React.JSX.Element | null {
  const key = `${STORAGE_KEY}:${from}:${version}`
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem(key) !== '1' } catch { return true }
  })
  const closeRef = useRef<HTMLButtonElement>(null)

  const close = (): void => {
    try { localStorage.setItem(key, '1') } catch { /* storage may be unavailable */ }
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div className="popup-escrim changelog-escrim" onClick={close}>
      <section className="popup changelog" role="dialog" aria-modal="true" aria-labelledby="changelog-title" onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} className="botao-janela popup__fechar" aria-label="Fechar changelog" onClick={close}>
          <X size={17} />
        </button>
        <header className="changelog__header">
          <div className="changelog__eyebrow"><RefreshCw size={14} /> HISTÓRICO DE ATUALIZAÇÃO</div>
          <h2 id="changelog-title">NEXUS <span>v{version}</span></h2>
          <p>Atualizado de v{from} para v{version}</p>
        </header>
        <div className="changelog__body">
          <div className="changelog__intro">
            <div className="changelog__check"><Check size={18} /></div>
            <div><strong>Atualização concluída</strong><span>Confira os recursos disponíveis no NEXUS.</span></div>
          </div>
          {changelogs.length > 0 ? changelogs.map((release) => (
            <section className="changelog__group" key={release.version}>
              <div className="changelog__group-icon"><RefreshCw size={18} /></div>
              <div className="changelog__group-content">
                <h3>Versão {release.version}</h3>
                <p className="changelog__release-notes">{release.notes}</p>
              </div>
            </section>
          )) : groups.map(({ title, description, items, icon: Icon }) => (
            <section className="changelog__group" key={title}>
              <div className="changelog__group-icon"><Icon size={18} /></div>
              <div className="changelog__group-content">
                <h3>{title}</h3>
                <p>{description}</p>
                <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            </section>
          ))}
        </div>
        <footer className="changelog__footer">
          <span><HardDrive size={14} /> NEXUS · Notas da versão</span>
          <button className="cta changelog__button" onClick={close}>Entendi</button>
        </footer>
      </section>
    </div>
  )
}
