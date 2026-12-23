import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { CATEGORY_BY_KEY } from '../data/categories'
import { CHAR_BY_ID, displayName } from '../data/characters'
import { resolveClash, type RoleResult } from '../engine/clash'
import { AnimeBadge, Avatar, InfoButton, PLAYER_COLOR, RoleName, ThemeToggle, accentVars, playerName } from '../components/ui'
import { useGame } from '../store'

/** Hold each settled role on screen for at least this long before auto-advancing (design doc: ~4 s floor). */
export const HOLD_MS = 4000
const FLIP_AT = 350 // cards flip face-up
const COUNT_MS = 900 // value count-up
const SETTLE_AT = FLIP_AT + 750 + COUNT_MS // winner shown

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

export default function ClashReveal() {
  const { draft, revealed, setRevealed, go } = useGame()
  const d = draft!
  const result = useMemo(() => resolveClash(d.teams, d.config.roles), [d])
  const n = result.rounds.length
  const cur = Math.min(revealed, n) - 1 // index of the role on stage
  const [settled, setSettled] = useState(-1) // highest index whose winner is shown
  const [instant, setInstant] = useState(false)
  const names = [playerName(0, d.config.mode), playerName(1, d.config.mode)]

  // Start the first role after a short lead-in.
  useEffect(() => {
    if (revealed !== 0) return
    const t = setTimeout(() => setRevealed(1), 700)
    return () => clearTimeout(t)
  }, [revealed, setRevealed])

  // Once a role has settled, hold it for HOLD_MS, then auto-advance.
  useEffect(() => {
    if (cur < 0 || settled !== cur || cur >= n - 1 || instant) return
    const t = setTimeout(() => setRevealed(cur + 2), HOLD_MS)
    return () => clearTimeout(t)
  }, [settled, cur, n, instant, setRevealed])

  const tally: [number, number] = [0, 0]
  result.rounds.forEach((r, i) => { if (i <= settled && r.winner !== null) tally[r.winner]++ })
  const done = settled >= n - 1
  const round = cur >= 0 ? result.rounds[cur] : null

  const next = () => {
    if (cur < 0) return setRevealed(1)
    if (settled < cur) return setSettled(cur) // finish this beat now
    if (cur < n - 1) setRevealed(cur + 2)
  }
  const skip = () => { setInstant(true); setRevealed(n); setSettled(n - 1) }

  return (
    <main className="halftone min-h-full pb-14">
      <Scoreboard names={names} tally={tally} rounds={result.rounds} settled={settled} cur={cur} />

      <div className="mx-auto max-w-[1080px] px-4 sm:px-8">
        {round ? (
          <Beat key={cur} round={round} names={names} index={cur} total={n}
            fast={instant || reduced()} forceSettled={settled >= cur} onSettled={() => setSettled((s) => Math.max(s, cur))} />
        ) : (
          <div className="grid h-[420px] place-items-center"><p className="slam headline text-[clamp(40px,7vw,64px)]">TEAMS LOCKED IN</p></div>
        )}

        {round && settled === cur && !done && !instant && (
          <div className="mx-auto mt-6 h-3.5 max-w-md overflow-hidden rounded-full border-[3px] border-ink bg-card" aria-hidden="true">
            <div key={cur} className="beatbar h-full bg-accent" style={{ animationDuration: `${HOLD_MS}ms` }} />
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!done && <button onClick={next} className="btn accent">NEXT ROLE →</button>}
          {!done && <button onClick={skip} className="btn">SKIP TO RESULT</button>}
          {done && <button onClick={() => go('result')} className="btn accent pop">SEE RESULT →</button>}
        </div>

        {settled >= 0 && (
          <ol className="mx-auto mt-10 grid max-w-[900px] gap-2.5">
            {result.rounds.slice(0, settled + 1).map((r, i) => i === cur ? null : <HistoryRow key={r.role} r={r} />).reverse()}
          </ol>
        )}
      </div>
    </main>
  )
}

function Scoreboard({ names, tally, rounds, settled, cur }: { names: string[]; tally: [number, number]; rounds: RoleResult[]; settled: number; cur: number }) {
  return (
    <div className="mx-auto grid max-w-[1080px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-3 px-4 pt-7 sm:gap-5 sm:px-8">
      {[0, 1].map((i) => (
        <div key={i} className={`panel px-4 py-3 sm:px-6 ${i === 1 ? 'order-3 text-right' : ''}`} style={{ '--shadow': PLAYER_COLOR[i] } as CSSProperties}>
          <p className="micro !text-[12px] sm:!text-[14px]">{names[i]}</p>
          <p key={tally[i]} className="bump display text-[clamp(40px,7vw,64px)] tabular-nums" style={{ color: PLAYER_COLOR[i] }} aria-live="polite">{tally[i]}</p>
        </div>
      ))}
      <div className="order-2 flex flex-col items-center justify-center gap-2">
        <h1 className="headline text-[clamp(22px,4vw,36px)]">CLASH</h1>
        <div className="flex max-w-[160px] flex-wrap justify-center gap-1.5" aria-label="Roles">
          {rounds.map((r, i) => (
            <span key={r.role} title={CATEGORY_BY_KEY[r.role].name} className="h-3.5 w-3.5 rounded-full border-2 border-ink"
              style={{ background: i <= settled ? (r.winner === null ? 'var(--mute)' : PLAYER_COLOR[r.winner]) : 'transparent', outline: i === cur ? '2px solid var(--accent)' : undefined, outlineOffset: 2 }} />
          ))}
        </div>
        <ThemeToggle />
      </div>
    </div>
  )
}

/** One role's reveal: role title slams in, both cards flip, values count up, winner glows. */
function Beat({ round, names, index, total, fast, forceSettled, onSettled }: {
  round: RoleResult; names: string[]; index: number; total: number; fast: boolean; forceSettled: boolean; onSettled: () => void
}) {
  const [phase, setPhase] = useState(fast || forceSettled ? 2 : 0) // 0 face-down, 1 flipped+counting, 2 settled
  const cb = useRef(onSettled)
  cb.current = onSettled
  useEffect(() => {
    if (fast || forceSettled) { setPhase(2); return }
    const a = setTimeout(() => setPhase(1), FLIP_AT)
    const b = setTimeout(() => setPhase(2), SETTLE_AT)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [fast, forceSettled])
  useEffect(() => { if (phase === 2) cb.current() }, [phase])

  const settled = phase === 2
  return (
    <section className="mt-6 sm:mt-8" aria-live="polite">
      <p className="text-center"><span className="tag-ink">ROLE {index + 1} / {total}</span></p>
      <h2 className="slam headline mt-3 text-center text-[clamp(38px,6.5vw,60px)] uppercase"><RoleName role={round.role} /></h2>
      <p className="mx-auto mt-2 max-w-[52ch] text-center font-semibold text-mute">{CATEGORY_BY_KEY[round.role].meaning}</p>
      <div className="mx-auto mt-6 grid max-w-[780px] grid-cols-2 gap-3 sm:gap-8">
        {[0, 1].map((i) => {
          const c = CHAR_BY_ID[round.ids[i]]
          const win = settled && round.winner === i
          const lose = settled && round.winner !== null && round.winner !== i
          return (
            <div key={i} className={`flip ${phase >= 1 || fast || forceSettled ? 'shown' : ''}`} style={{ transitionDelay: `${i * 120}ms` }}>
              <div className="flip-inner" style={{ transitionDelay: `${i * 140}ms` }}>
                <div className={`face clashcard acc relative flex flex-col items-center gap-2 p-4 text-center sm:p-5 ${win ? 'winner' : ''} ${lose ? 'loser' : ''}`} style={accentVars(c)}>
                  <span className="absolute left-3 top-3 rounded-full border-2 border-ink px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white" style={{ background: PLAYER_COLOR[i] }}>{names[i]}</span>
                  <span className="absolute right-3 top-3"><InfoButton id={c.id} small /></span>
                  <span className="mt-6 block h-2 w-full rounded bg-[var(--ac)]" />
                  <Avatar c={c} size={96} />
                  <p className="text-[17px] font-extrabold leading-tight sm:text-xl">{c.name}</p>
                  <AnimeBadge c={c} withForm />
                  {win && <span className="stamp !static !text-base" style={{ background: 'var(--win)' }}>WINS!</span>}
                  <div>
                    <p className="display text-[clamp(52px,8vw,80px)] tabular-nums" style={{ color: win ? 'var(--win)' : 'var(--ink)' }}>
                      <CountUp to={round.values[i]} run={phase >= 1} fast={fast || forceSettled} />
                    </p>
                  </div>
                </div>
                <div className="face back clashcard acc grid place-items-center" aria-hidden="true"
                  style={{ ...accentVars(c), background: 'radial-gradient(var(--ink) 2px, transparent 2.4px) 0 0/14px 14px, var(--ac)' }}>
                  <span className="display rounded-full border-4 border-ink bg-card px-6 py-3 text-6xl">?</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <p className={`display mt-6 text-center text-[clamp(18px,3vw,26px)] uppercase transition-opacity duration-300 ${settled ? 'opacity-100' : 'opacity-0'}`}>
        {round.winner === null ? 'Dead even — no point' : <><span style={{ color: PLAYER_COLOR[round.winner] }}>{names[round.winner]}</span> takes {CATEGORY_BY_KEY[round.role].name}</>}
      </p>
    </section>
  )
}

function CountUp({ to, run, fast }: { to: number; run: boolean; fast: boolean }) {
  const [v, setV] = useState(fast ? to : 0)
  useEffect(() => {
    if (fast) { setV(to); return }
    if (!run) return
    let raf = 0
    const t0 = performance.now() + 650 // let the flip land first
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / COUNT_MS))
      setV(Math.round(to * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, run, fast])
  return <>{v}</>
}

function HistoryRow({ r }: { r: RoleResult }) {
  return (
    <li className="rise grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-[12px] border-[3px] border-ink bg-card px-3 py-2 text-sm">
      {[0, 1].map((i) => {
        const c = CHAR_BY_ID[r.ids[i]]
        const won = r.winner === i
        return (
          <span key={i} className={`flex items-center gap-2 ${i ? 'order-3 flex-row-reverse text-right' : ''} ${won ? 'font-extrabold' : 'font-semibold text-mute'}`}>
            <b className="w-8 tabular-nums" style={{ color: won ? 'var(--win)' : undefined }}>{r.values[i]}</b>
            <Avatar c={c} size={30} />
            <span className="truncate">{displayName(c)}</span>
          </span>
        )
      })}
      <RoleName role={r.role} className="order-2 justify-center text-[12px] font-extrabold uppercase tracking-wide" />
    </li>
  )
}
