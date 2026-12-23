import { useMemo, useState } from 'react'
import { ANIME, CHARACTERS, baseOf, type Character } from '../data/characters'
import { Avatar, CodexEntry, ScreenHeader } from '../components/ui'
import { useGame } from '../store'

export default function Codex() {
  const go = useGame((s) => s.go)
  const [q, setQ] = useState('')
  const [anime, setAnime] = useState('')
  const [sel, setSel] = useState<string>(CHARACTERS[0].id)
  const groups = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    const m = new Map<string, Character[]>()
    for (const c of CHARACTERS) {
      if (anime && c.anime !== anime) continue
      const hay = `${c.name} ${c.formLabel ?? ''} ${c.anime}`.toLowerCase()
      if (!words.every((w) => hay.includes(w))) continue
      const k = baseOf(c)
      m.set(k, [...(m.get(k) ?? []), c])
    }
    return [...m.values()]
  }, [q, anime])

  return (
    <main className="halftone min-h-full pb-14">
      <ScreenHeader title="Character Codex" step={`${new Set(CHARACTERS.map(baseOf)).size} characters · ${CHARACTERS.length} forms`} onBack={() => go('home')} />
      <div className="mx-auto grid max-w-[1280px] gap-7 px-4 py-7 sm:px-11 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <aside>
          <div className="flex flex-col gap-2">
            <input id="codex-search" type="search" placeholder="Search name, form or anime" value={q} onChange={(e) => setQ(e.target.value)} className="h-12 rounded-[10px] border-[3px] border-ink bg-card px-3 font-semibold" />
            <select id="codex-anime" value={anime} onChange={(e) => setAnime(e.target.value)} className="h-12 rounded-[10px] border-[3px] border-ink bg-card px-2 font-semibold">
              <option value="">All anime</option>
              {ANIME.map((a) => <option key={a.name}>{a.name}</option>)}
            </select>
          </div>
          <ul className="mt-3 grid max-h-[38vh] gap-1 overflow-y-auto pr-1 md:max-h-[70vh]">
            {groups.map((g) => {
              const on = g.some((c) => c.id === sel)
              return (
                <li key={baseOf(g[0])}>
                  <button onClick={() => setSel(g[0].id)} className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left ${on ? 'bg-ink text-bg' : 'hover:bg-card2'}`}>
                    <Avatar c={g[0]} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{g[0].name}</span>
                      <span className={`block truncate text-[13px] ${on ? 'opacity-75' : 'text-mute'}`}>{g[0].anime}{g.length > 1 ? ` · ${g.length} forms` : ''}</span>
                    </span>
                  </button>
                </li>
              )
            })}
            {groups.length === 0 && <li className="p-3 text-mute">No one matches that search.</li>}
          </ul>
        </aside>
        <section className="panel p-6">
          <CodexEntry initialId={sel} />
          <p className="mt-6 text-sm font-semibold text-mute">Portraits are generated placeholders in each series’ colour; bolts count power-up forms.</p>
        </section>
      </div>
    </main>
  )
}

