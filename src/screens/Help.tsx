import { CATEGORIES } from '../data/categories'
import { HELP_PANELS } from '../data/helpContent'
import { ScreenHeader } from '../components/ui'
import { useGame } from '../store'

const FLOW = ['Setup', 'Draw palette', 'Pick or pass', 'Assign a role', 'All filled?', 'Clash']

export default function Help() {
  const go = useGame((s) => s.go)
  return (
    <main className="halftone min-h-full pb-14">
      <ScreenHeader title="How to play" onBack={() => go('home')} />
      <div className="mx-auto max-w-[900px] px-4 py-6 sm:px-8">
        <ol className="flex flex-wrap items-center gap-2" aria-label="Draft turn loop">
          {FLOW.map((f, i) => (
            <li key={f} className="flex items-center gap-2">
              <span className={`rounded-full border-[3px] border-ink px-3.5 py-1.5 text-[12px] font-extrabold uppercase tracking-wide ${i === FLOW.length - 1 ? 'bg-accent text-[var(--on-accent)]' : 'bg-card'}`}>{f}</span>
              {i < FLOW.length - 1 && <span aria-hidden="true" className="text-mute">→</span>}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-mute">Not all filled? The next player draws a palette. Passing redraws while you have passes left.</p>

        <div className="mt-8 grid gap-7">
          {HELP_PANELS.map((p, i) => (
            <details key={p.title} open={i === 0} className="panel p-4">
              <summary className="micro min-h-11 cursor-pointer content-center">{p.title}</summary>
              {p.steps && <ol className="ml-5 mt-2 list-decimal space-y-1">{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
              {p.paragraphs.map((t) => <p key={t} className="mt-2 max-w-[68ch]">{t}</p>)}
            </details>
          ))}
          <details className="panel p-4">
            <summary className="micro min-h-11 cursor-pointer content-center">What does each role mean?</summary>
            <p className="mt-2 text-mute">Every character has a 0–100 value in all 14 roles, so anyone can fill any slot — just not equally well.</p>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {CATEGORIES.map((c) => (
                <div key={c.key} className="rounded-[12px] border-2 border-ink bg-card2 p-3">
                  <dt className="font-bold">{c.name} <span className="text-sm font-semibold text-mute">{c.abbr}</span></dt>
                  <dd className="text-sm">{c.meaning}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </main>
  )
}
