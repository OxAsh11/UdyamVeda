import { isValidChart, type GuideChart } from '@/lib/marketing/patra'

/** Haldi marker: the one phrase or amount that matters most. Never a label. */
export function Mark({ children }: { children: React.ReactNode }) {
  return <mark className="pt-mark">{children}</mark>
}

/** A term a skimming reader should notice. */
export function Keyword({ children }: { children: React.ReactNode }) {
  return <strong className="pt-key">{children}</strong>
}

export function NumberedHeading({ n, color, id, children }: { n: number; color: string; id?: string; children: React.ReactNode }) {
  return (
    <h2 className="pt-h2 pt-numbered" id={id}>
      <span className="pt-num" style={{ background: color }} aria-hidden="true">{n}</span>
      {children}
    </h2>
  )
}

export function StepsDiagram({ steps }: { steps: ReadonlyArray<{ title: string }> }) {
  if (steps.length === 0) return null
  return (
    <ol className="pt-steps" aria-label="Steps at a glance">
      {steps.map((step, index) => (
        <li key={`${index}-${step.title}`}>
          <span className={index === 0 ? 'pt-step-dot pt-step-first' : 'pt-step-dot'}>{index + 1}</span>
          <span className="pt-step-title">{step.title}</span>
        </li>
      ))}
    </ol>
  )
}

export function BarChart({ chart, color }: { chart: GuideChart | undefined; color: string }) {
  if (!isValidChart(chart)) return null
  const max = Math.max(...chart.bars.map(bar => bar.value))
  const summary = chart.bars.map(bar => `${bar.label} ${bar.value}`).join(', ')
  return (
    <figure className="pt-figure pt-chart">
      <figcaption>{chart.caption} <span>({chart.unit})</span></figcaption>
      <div className="pt-bars" role="img" aria-label={`Bar chart in ${chart.unit}: ${summary}`}>
        {chart.bars.map((bar, index) => (
          <div key={`${index}-${bar.label}`} className="pt-bar">
            <span className="pt-bar-value">{bar.value}</span>
            <span className="pt-bar-fill" style={{ height: `${Math.max(6, (bar.value / max) * 100)}%`, background: color }} />
            <span className="pt-bar-label">{bar.label}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}
