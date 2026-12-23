import { useMemo, type CSSProperties } from 'react'
import { CATEGORY_BY_KEY } from '../data/categories'
import { CHAR_BY_ID } from '../data/characters'
import { resolveClash } from '../engine/clash'
import { Avatar, PLAYER_COLOR, ThemeToggle, playerName } from '../components/ui'
import { TeamSlots } from './Draft'
import { useGame } from '../store'

export default function Result() {
  const { draft, rematch, go } = useGame()
  const d = draft!
  const r = useMemo(() => resolveClash(d.teams, d.config.roles), [d])
  const names = [playerName(0, d.config.mode), playerName(1, d.config.mode)]
  const color = r.winner === null ? 'var(--ink)' : PLAYER_COLOR[r.winner]
  const title = r.winner === null ? 'DRAW' : d.config.mode === 'cpu' ? (r.winner === 0 ? 'YOU WIN!' : 'CPU WINS') : `${names[r.winner].toUpperCase()} WINS!`
  const mvp = r.winner === null ? null : r.rounds.filter((x) => x.winner === r.winner).sort((a, b) => Math.abs(b.values[0] - b.values[1]) - Math.abs(a.values[0] - a.values[1]))[0]

  return (
    <main className="halftone min-h-full pb-14">
      <div className="mx-auto flex max-w-[1280px] justify-end px-4 pt-7 sm:px-11"><ThemeToggle /></div>
      <section className="mx-auto max-w-[900px] px-4 pt-2 text-center sm:px-8">
        <div className="panel pop px-5 py-8 sm:px-10" style={{ '--shadow': color } as CSSProperties}>
          <h1 className="headline text-[clamp(44px,10vw,92px)]">{title}</h1>
          <p className="display mt-3 text-[clamp(36px,7vw,56px)] tabular-nums">
            <span style={{ color: PLAYER_COLOR[0] }}>{r.wins[0]}</span> – <span style={{ color: PLAYER_COLOR[1] }}>{r.wins[1]}</span>
          </p>
          <p className="micro mt-2 !text-[13px] text-mute">
            ROLES WON{r.ties ? ` · ${r.ties} TIED` : ''}
            {r.decidedBy !== 'roles' && ` · ROSTER TOTALS ${r.totals[0]} VS ${r.totals[1]}${r.decidedBy === 'tiebreak' ? ' DECIDED IT' : ', STILL LEVEL'}`}
          </p>
          {mvp && (
            <div className="mx-auto mt-6 flex max-w-md items-center gap-3 rounded-[14px] border-[3px] border-ink bg-card2 p-3 text-left">
              <Avatar c={CHAR_BY_ID[mvp.ids[r.winner!]]} size={56} />
              <p className="text-sm font-semibold"><b className="block text-base font-extrabold">Biggest win: {CHAR_BY_ID[mvp.ids[r.winner!]].name}</b>
                {CATEGORY_BY_KEY[mvp.role].name}, {mvp.values[r.winner!]} vs {mvp.values[1 - r.winner!]}</p>
            </div>
          )}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button onClick={rematch} className="btn accent">REMATCH →</button>
            <button onClick={() => go('anime')} className="btn">NEW MATCH</button>
            <button onClick={() => go('home')} className="btn">HOME</button>
          </div>
        </div>
      </section>
      <div className="mx-auto mt-10 grid max-w-[1280px] gap-7 px-4 sm:px-11 md:grid-cols-2">
        {([0, 1] as const).map((i) => (
          <aside key={i} className="panel side flex flex-col gap-3 p-[22px]" style={{ '--shadow': PLAYER_COLOR[i] } as CSSProperties}>
            <div className="flex items-center gap-2">
              <span className="micro">{names[i]}’S TEAM</span>
              <span className="ml-auto text-[13px] font-extrabold text-mute">{r.wins[i]} WON</span>
            </div>
            <TeamSlots team={d.teams[i]} roles={d.config.roles} values wins={Object.fromEntries(r.rounds.map((x) => [x.role, x.winner === i]))} />
          </aside>
        ))}
      </div>
    </main>
  )
}
