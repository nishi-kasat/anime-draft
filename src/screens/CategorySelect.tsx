import { CATEGORIES, MAX_ROLES, MIN_ROLES, QUICK_MATCH_ROLES, ROLE_KEYS } from '../data/categories'
import { CHARACTERS } from '../data/characters'
import { validateConfig, type Difficulty } from '../engine/draft'
import { Button, RoleName, ScreenHeader } from '../components/ui'
import { useGame } from '../store'

function Stepper({ id, label, value, min, max, onChange, hint }: { id: string; label: string; value: number; min: number; max: number; onChange: (n: number) => void; hint: string }) {
  return (
    <div className="panel p-5">
      <label htmlFor={id} className="micro">{label}</label>
      <div className="mt-2 flex items-center gap-2">
        <Button kind="ghost" className="!px-4" disabled={value <= min} onClick={() => onChange(value - 1)}>−</Button>
        <input id={id} type="number" min={min} max={max} value={value}
          onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
          className="h-12 w-16 rounded-[10px] border-[3px] border-ink bg-card2 text-center font-extrabold tabular-nums" />
        <Button kind="ghost" className="!px-4" disabled={value >= max} onClick={() => onChange(value + 1)}>+</Button>
      </div>
      <p className="mt-2 text-sm font-semibold text-mute">{hint}</p>
    </div>
  )
}

export default function CategorySelect() {
  const { config, toggleRole, setConfig, go, startDraft } = useGame()
  const v = validateConfig(config, CHARACTERS)
  const isQuick = config.roles.length === QUICK_MATCH_ROLES.length && QUICK_MATCH_ROLES.every((r) => config.roles.includes(r))
  return (
    <main className="halftone min-h-full">
      <ScreenHeader title="Roles & rules" step="Setup 2 of 2" onBack={() => go('anime')} />
      <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-11">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="micro">Roles in play <span className="text-mute">({config.roles.length} of {MAX_ROLES}, min {MIN_ROLES})</span></h2>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button kind={isQuick ? 'primary' : 'ghost'} onClick={() => setConfig({ roles: QUICK_MATCH_ROLES })}>QUICK MATCH · 7</Button>
            <Button kind="ghost" onClick={() => setConfig({ roles: [...ROLE_KEYS] })}>ALL 14</Button>
          </div>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const on = config.roles.includes(c.key)
            return (
              <li key={c.key}>
                <div className={`flex min-h-11 items-center gap-2 rounded-full border-[3px] border-ink pl-1.5 pr-3 text-[13px] font-extrabold uppercase tracking-wide ${on ? 'bg-accent text-[var(--on-accent)]' : 'bg-card'}`}>
                  <button aria-pressed={on} onClick={() => toggleRole(c.key)} className="grid h-8 w-8 place-items-center rounded-full text-sm font-black" aria-label={`${on ? 'Remove' : 'Add'} ${c.name}`}
                    style={{ background: on ? 'var(--ink)' : 'var(--card2)', color: on ? 'var(--bg)' : 'var(--ink)' }}>{on ? '✓' : '+'}</button>
                  <RoleName role={c.key} />
                </div>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-sm font-semibold text-mute">Roles are revealed in this order during the clash.</p>

        <h2 className="micro mt-10">Draft rules</h2>
        <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-7">
          <Stepper id="palette-size" label="Palette size" value={config.paletteSize} min={2} max={6} onChange={(n) => setConfig({ paletteSize: n })} hint="Random characters shown each turn. Bigger = more control." />
          <Stepper id="pass-budget" label="Passes per player" value={config.passBudget} min={0} max={10} onChange={(n) => setConfig({ passBudget: n })} hint="Redraws for the whole draft. 0 is the hardest setting." />
          <div className="panel p-5">
            <span className="micro">One form per character</span>
            <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3">
              <input id="one-form" type="checkbox" checked={config.oneFormPerCharacter} onChange={(e) => setConfig({ oneFormPerCharacter: e.target.checked })} className="h-6 w-6 accent-[var(--accent)]" />
              <span>Drafting any form removes that person’s other forms</span>
            </label>
          </div>
          {config.mode === 'cpu' && (
            <div className="panel p-5">
              <span className="micro">Computer difficulty</span>
              <div className="mt-2 flex gap-2" role="radiogroup">
                {(['easy', 'normal', 'hard'] as Difficulty[]).map((d) => (
                  <button key={d} role="radio" aria-checked={config.difficulty === d} onClick={() => setConfig({ difficulty: d })}
                    className={`rolepill flex-1 justify-center ${config.difficulty === d ? '!bg-ink !text-bg' : ''}`}>{d}</button>
                ))}
              </div>
              <p className="mt-2 text-sm font-semibold text-mute">Harder = less randomness in its picks.</p>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 mt-8 flex flex-wrap items-center gap-3 border-t-[3px] border-ink bg-bg py-4">
          <p className={`font-extrabold ${v.ok ? '' : 'text-p1'}`} role="status">
            {v.ok ? `${config.mode === 'cpu' ? 'You vs Computer' : 'Player 1 vs Player 2'} · ${config.roles.length * 2} picks` : v.message}
          </p>
          <Button kind="accent" className="ml-auto" disabled={!v.ok} onClick={startDraft}>START DRAFT →</Button>
        </div>
      </div>
    </main>
  )
}
