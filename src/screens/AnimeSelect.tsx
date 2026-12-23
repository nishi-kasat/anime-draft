import { ANIME, CHARACTERS, baseOf } from '../data/characters'
import { Button, ScreenHeader, accentVars } from '../components/ui'
import { useGame } from '../store'

export default function AnimeSelect() {
  const { config, toggleAnime, setConfig, go } = useGame()
  const pool = CHARACTERS.filter((c) => config.anime.includes(c.anime))
  return (
    <main className="halftone min-h-full">
      <ScreenHeader title="Choose the anime pool" step="Setup 1 of 2" onBack={() => go('home')} />
      <div className="mx-auto max-w-[1280px] px-4 py-7 sm:px-11">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <p className="font-semibold text-mute">Every character from every chosen anime goes into one shared pool.</p>
          <div className="ml-auto flex gap-2">
            <Button kind="ghost" onClick={() => setConfig({ anime: ANIME.map((a) => a.name) })}>SELECT ALL</Button>
            <Button kind="ghost" onClick={() => setConfig({ anime: [] })}>CLEAR</Button>
          </div>
        </div>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
          {ANIME.map((a) => {
            const on = config.anime.includes(a.name)
            const chars = CHARACTERS.filter((c) => c.anime === a.name)
            const people = new Set(chars.map(baseOf)).size
            return (
              <li key={a.name}>
                <button aria-pressed={on} onClick={() => toggleAnime(a.name)}
                  className={`acc flex h-full min-h-28 w-full flex-col justify-between rounded-[14px] border-[3px] border-ink p-4 text-left transition-transform ${on ? 'bg-[var(--ac)] text-[var(--onac)]' : 'bg-card hover:-translate-y-0.5'}`}
                  style={{ ...accentVars(CHARACTERS.find((c) => c.anime === a.name)!), boxShadow: on ? '5px 5px 0 var(--ink)' : undefined }}>
                  <span className="flex items-start justify-between gap-2">
                    <span className="display text-[19px] uppercase">{a.name}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-card text-sm font-black text-ink">{on ? '✓' : ''}</span>
                  </span>
                  <span className="mt-2 text-sm font-bold opacity-85" >{people} characters{chars.length > people ? ` · ${chars.length} forms` : ''}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="sticky bottom-0 mt-8 flex flex-wrap items-center gap-3 border-t-[3px] border-ink bg-bg py-4">
          <p className="font-extrabold">{pool.length} draftable forms in the pool</p>
          <Button kind="accent" className="ml-auto" disabled={config.anime.length === 0} onClick={() => go('roles')}>NEXT: ROLES →</Button>
        </div>
      </div>
    </main>
  )
}
