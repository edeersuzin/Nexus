import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import type { ProviderInfo } from '@shared/ipc'
import { useLauncher } from '../store/launcher'

/** Icons already asked from the main process (id|key → data URL), shared by every place that shows them. */
const icons = new Map<string, string | null>()

/**
 * The port's icon, taken from its repository (its launcher's or the owner's avatar). Until it arrives, or
 * when there is none, the first letter of the name: no made-up art. Installed ports get a purple check on it.
 */
export function PortIcon({ p, size }: { p: ProviderInfo; size: number }): React.JSX.Element {
  const act = useLauncher((s) => s.act)
  const k = p.iconKey ? `${p.id}|${p.iconKey}` : null
  const [src, setSrc] = useState<string | null>(k ? (icons.get(k) ?? null) : null)
  useEffect(() => {
    if (!k) return setSrc(null)
    if (icons.has(k)) return setSrc(icons.get(k)!)
    let live = true
    void act('port:icon', p.id).then((u) => {
      icons.set(k, u ?? null)
      if (live) setSrc(u ?? null)
    })
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k])
  return (
    <span className="port-icon" style={{ '--size': `${size}px` } as React.CSSProperties} aria-hidden="true">
      <span className="port-icon__art">{src ? <img src={src} alt="" width={size} height={size} draggable={false} /> : p.name.trim().charAt(0)}</span>
      {p.installed && (
        <span className="port-icon__check">
          <Check strokeWidth={3.5} />
        </span>
      )}
    </span>
  )
}
