/**
 * A number that changes every second must not shake: each digit gets its own cell (.dig) with tabular
 * figures, so the text around it stays still whatever font is in use.
 */
export function Tabular({ text }: { text: string }): React.JSX.Element {
  const parts: React.ReactNode[] = []
  let run = ''
  for (const ch of text) {
    if (ch >= '0' && ch <= '9') {
      if (run) parts.push(run)
      run = ''
      parts.push(
        <span key={parts.length} className="dig">
          {ch}
        </span>
      )
    } else run += ch
  }
  if (run) parts.push(run)
  return <>{parts}</>
}
