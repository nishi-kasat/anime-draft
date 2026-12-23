import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { CATEGORY_BY_KEY, type RoleKey } from '../data/categories'
import { ANIME, CHAR_BY_ID, baseOf, displayName, type Character } from '../data/characters'
import { decide } from '../engine/ai'
import { availableIds, canPass, currentPlayer, openRoles, type DraftState, type LogEntry, type PlayerIndex, type Team } from '../engine/draft'
import { AnimeBadge, Avatar, InfoButton, PLAYER_COLOR, RoleName, ThemeToggle, accentVars, playerName } from '../components/ui'
import { useGame } from '../store'

/* CPU cadence: think, then show its choice on its own palette before it lands on its board. */
const AI_THINK = 1300
const AI_SHOW_PICK = 1100
const FLASH_MS = 1100

/*
 * Draft screen. Two rules from the design doc shape it:
 *  - No peeking: no stat values or suggested roles anywhere while the draft runs.
 *  - Opponent visibility: both sides see each other's palette, picks (and roles) and passes live — the CPU included.
 */
export default function Draft() {
  const { draft, doPick, doPass, handoff, endHandoff, go } = useGame()
  const d = draft!
  const p = currentPlayer(d)
  const mode = d.config.mode
  const aiTurn = mode === 'cpu' && p === 1
  // Who sits in the top row ("you"): the human in CPU mode, the player on the clock in local mode.
  const me: PlayerIndex = mode === 'cpu' ? 0 : p
  const opp: PlayerIndex = me === 0 ? 1 : 0
  const myTurn = p === me && !aiTurn

  const [selected, setSelected] = useState<string | null>(null)
  const [quitting, setQuitting] = useState(false)
  const [aiPick, setAiPick] = useState<{ id: string; role: RoleKey } | null>(null)
  const [flash, setFlash] = useState<{ entry: LogEntry; n: number } | null>(null)

  useEffect(() => setSelected(null), [d.pickIndex, d.palette])

  // Flash every pass and pick on the side that made it (both players see both).
  const logLen = d.log.length
  useEffect(() => {
    if (!logLen) return
    setFlash({ entry: d.log[logLen - 1], n: logLen })
    const t = setTimeout(() => setFlash(null), FLASH_MS)
    return () => clearTimeout(t)
  }, [logLen])

  // CPU turn, surfaced through the same panel and cadence as a human's.
  useEffect(() => {
    if (!aiTurn) return
    let t2: ReturnType<typeof setTimeout> | undefined
    const t1 = setTimeout(() => {
      const s = useGame.getState()
      if (!s.draft || s.draft !== d) return
      const dec = decide(s.draft, Math.random)
      if (dec.kind === 'pass') return s.doPass()
      setAiPick({ id: dec.characterId, role: dec.role })
      t2 = setTimeout(() => { setAiPick(null); useGame.getState().doPick(dec.characterId, dec.role) }, AI_SHOW_PICK)
    }, AI_THINK)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [aiTurn, d])

  // Keep the side that's acting in view.
  const meRef = useRef<HTMLElement>(null)
  const oppRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = (p === me ? meRef : oppRef).current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 0 || r.top > innerHeight - 160) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [p, me])

  if (handoff) return <Handoff who={playerName(p, mode)} color={PLAYER_COLOR[p]} onGo={endHandoff} />

  const round = Math.floor(d.pickIndex / 2) + 1
  const rounds = d.config.roles.length
  const lastPick = [...d.log].reverse().find((l) => l.kind === 'pick')
  const title = myTurn ? 'YOUR PALETTE' : mode === 'cpu' ? 'CPU’S TURN' : `${playerName(p, mode).toUpperCase()}’S TURN`
  const pickInto = (role: RoleKey) => selected && doPick(selected, role)

  return (
    <main className="halftone min-h-full pb-16">
      <header className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-8 sm:px-11 sm:pt-9">
        <div className="flex items-center gap-3.5">
          {quitting ? (
            <span className="flex items-center gap-2 text-sm font-extrabold">QUIT?
              <button onClick={() => go('home')} className="btn accent !min-h-11 !px-4">YES</button>
              <button onClick={() => setQuitting(false)} className="btn !min-h-11 !px-4">NO</button>
            </span>
          ) : <button onClick={() => setQuitting(true)} className="iconbtn" aria-label="Quit match">←</button>}
          <span className="tag-ink">ROUND {Math.min(round, rounds)} / {rounds}</span>
        </div>
        <h1 className="headline order-last w-full text-center text-[clamp(28px,4.4vw,40px)] lg:order-none lg:w-auto">{title}</h1>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Passes left={d.passesLeft[me]} budget={d.config.passBudget} label={mode === 'cpu' ? 'PASSES' : `P${me + 1} PASSES`} />
        </div>
      </header>
      <p className="mx-auto mt-3 max-w-[1280px] px-4 text-center text-sm font-bold text-mute sm:px-11" aria-live="polite">
        {lastPick ? describe(lastPick, d) : 'Values stay hidden until the clash — pick on what you know.'}
      </p>

      <div className="mx-auto mt-5 grid max-w-[1280px] gap-7 px-4 sm:px-11">
        <section ref={meRef} aria-label="Your side" className="grid scroll-mt-4 gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <PalettePanel d={d} player={me} isTurn={myTurn} mine selected={selected} onSelect={setSelected} onAssign={pickInto}
            onPass={doPass} flash={flash} aiPick={null} />
          <TeamPanel d={d} player={me} title={mode === 'cpu' ? 'YOUR TEAM' : `${playerName(me, mode).toUpperCase()} · YOUR TEAM`}
            shadow="var(--accent)" newest={flash?.entry.kind === 'pick' && flash.entry.player === me ? flash : null}
            onSlot={myTurn && selected ? pickInto : undefined} />
        </section>

        <section ref={oppRef} aria-label="Opponent's side" className="grid scroll-mt-4 gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <PalettePanel d={d} player={opp} isTurn={p === opp} mine={false} selected={null} flash={flash} aiPick={p === opp ? aiPick : null} />
          <TeamPanel d={d} player={opp} title={`${playerName(opp, mode).toUpperCase()}’S TEAM`} shadow={PLAYER_COLOR[opp]}
            newest={flash?.entry.kind === 'pick' && flash.entry.player === opp ? flash : null} />
        </section>

        <PoolBrowser d={d} />
      </div>
    </main>
  )
}

function describe(l: LogEntry, d: DraftState) {
  const who = playerName(l.player, d.config.mode)
  if (l.kind === 'pass') return `${who} passed and redrew.`
  return `${who} took ${displayName(CHAR_BY_ID[l.characterId!])} as ${CATEGORY_BY_KEY[l.role!].name}.`
}

function Passes({ left, budget, label }: { left: number; budget: number; label: string }) {
  return (
    <div className="ctrl" role="status" aria-label={`${label}: ${left} of ${budget} left`}>
      <span>{label}</span>
      <span className="flex max-w-[120px] flex-wrap gap-[5px]" aria-hidden="true">
        {budget === 0 ? <span className="text-mute">NONE</span> : Array.from({ length: budget }, (_, i) => (
          <span key={i} className="h-3.5 w-3.5 rounded-full border-2 border-ink" style={{ background: i < left ? 'var(--ink)' : 'transparent' }} />
        ))}
      </span>
    </div>
  )
}

/** A side's palette: live while it's their turn, their last draw (with the pick marked) otherwise. Identity only. */
function PalettePanel({ d, player, isTurn, mine, selected, onSelect, onAssign, onPass, flash, aiPick }: {
  d: DraftState; player: PlayerIndex; isTurn: boolean; mine: boolean; selected: string | null
  onSelect?: (id: string | null) => void; onAssign?: (r: RoleKey) => void; onPass?: () => void
  flash: { entry: LogEntry; n: number } | null; aiPick: { id: string; role: RoleKey } | null
}) {
  const mode = d.config.mode
  const name = playerName(player, mode)
  const ids = isTurn ? d.palette : d.palettes[player]
  const last = [...d.log].reverse().find((l) => l.player === player && l.kind === 'pick')
  const shownPick = aiPick ?? (!isTurn && last && ids.includes(last.characterId!) ? { id: last.characterId!, role: last.role! } : null)
  const open = openRoles(d.teams[player], d.config.roles)
  const passedNow = flash?.entry.player === player && flash.entry.kind === 'pass'
  const interactive = mine && isTurn
  const label = mine
    ? (isTurn ? 'PICK ONE — ASSIGN TO ANY OPEN ROLE' : 'WAITING — YOUR LAST PALETTE')
    : (isTurn ? `${name.toUpperCase()}’S PALETTE — ${aiPick ? 'PICKED!' : 'CHOOSING…'}` : `${name.toUpperCase()}’S PALETTE — LAST TURN`)

  return (
    <div className="panel relative flex flex-col gap-4 p-5 sm:p-[26px]" style={{ '--shadow': mine ? 'var(--ink)' : PLAYER_COLOR[player] } as CSSProperties}>
      <div className="flex flex-wrap items-center gap-3">
        <span className={`micro ${isTurn && !mine ? 'thinking' : ''}`}>{label}</span>
        {!mine && <span className="ml-auto"><Passes left={d.passesLeft[player]} budget={d.config.passBudget} label="PASSES" /></span>}
        {isTurn && <span className="tag-ink !px-2.5 !py-1 !text-[11px]" style={{ background: PLAYER_COLOR[player], color: '#fff' }}>ON THE CLOCK</span>}
      </div>

      <div className="relative flex-1">
        {passedNow && <span key={flash!.n} className="stamp left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" role="status">PASSED!</span>}
        {ids.length === 0 ? (
          <div className="grid h-full grid-cols-3 gap-3 sm:gap-5">
            {Array.from({ length: d.config.paletteSize }, (_, i) => (
              <div key={i} className="pcard min-h-[200px] justify-center border-dashed !bg-transparent" style={{ '--tilt': i % 2 ? '2deg' : '-2deg' } as CSSProperties}>
                <span className="avatar !border-dashed !bg-transparent" style={{ width: 72, height: 72, borderColor: 'var(--dash)', color: 'var(--mute)' }}>?</span>
                <span className="text-sm font-bold text-mute">Not drawn yet</span>
              </div>
            ))}
          </div>
        ) : (
          <ul className={`grid h-full auto-rows-fr gap-3 sm:gap-5 ${ids.length >= 3 ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'} ${ids.length > 3 ? 'lg:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]' : ''}`}>
            {ids.map((id, i) => {
              const c = CHAR_BY_ID[id]
              const isSel = interactive && selected === id
              const isPicked = shownPick?.id === id
              const tilt = i % 2 ? '2deg' : '-2deg'
              const cls = `pcard acc h-full ${interactive ? 'tappable' : ''} ${isPicked ? 'picked' : ''} ${shownPick && !isPicked ? 'dropped' : ''}`
              const body = (
                <>
                  <span className="stripe" />
                  <Avatar c={c} size={88} />
                  <span className="text-[17px] font-extrabold leading-tight">{c.name}</span>
                  <AnimeBadge c={c} withForm />
                  {isPicked && <span className="rolepill pop !min-h-0 !py-1 !text-[11px]" style={{ background: PLAYER_COLOR[player], color: '#fff' }}>→ {CATEGORY_BY_KEY[shownPick.role].name}</span>}
                </>
              )
              return (
                <li key={`${id}-${i}`} className="rise relative h-full" style={{ animationDelay: `${i * 70}ms` }}>
                  {interactive ? (
                    <div role="button" tabIndex={0} aria-pressed={isSel} aria-label={displayName(c)} className={cls}
                      style={{ ...accentVars(c), '--tilt': tilt, '--team': PLAYER_COLOR[player] } as CSSProperties}
                      onClick={() => onSelect?.(isSel ? null : id)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(isSel ? null : id) } }}>
                      {body}
                    </div>
                  ) : (
                    <div className={cls} style={{ ...accentVars(c), '--tilt': tilt, '--team': PLAYER_COLOR[player] } as CSSProperties} aria-label={displayName(c)}>{body}</div>
                  )}
                  <span className="absolute right-3 top-9 z-10"><InfoButton id={id} small /></span>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {interactive && selected && (
        <div className="pop rounded-[14px] border-[3px] border-ink bg-card2 p-4">
          <p className="micro">ASSIGN {CHAR_BY_ID[selected].name} TO:</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {open.map((r) => <li key={r}><button className="rolepill" onClick={() => onAssign?.(r)}>{CATEGORY_BY_KEY[r].name}</button></li>)}
          </ul>
          <p className="mt-2 text-[13px] font-semibold text-mute">Or tap an open slot in your team. No numbers until the clash — it’s your call.</p>
        </div>
      )}

      {mine && (
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn accent" disabled={!isTurn || !canPass(d)} onClick={onPass}>PASS →</button>
          {isTurn && d.passesLeft[player] > 0 && !canPass(d) && <span className="text-sm font-bold text-mute">Pool too small to redraw</span>}
        </div>
      )}
    </div>
  )
}

/** Sidebar team board (mockup's "Your team"); a new pick slides into its slot immediately. */
export function TeamPanel({ d, player, title, shadow, newest, onSlot }: {
  d: DraftState; player: PlayerIndex; title: string; shadow: string; newest: { entry: LogEntry; n: number } | null; onSlot?: (r: RoleKey) => void
}) {
  return (
    <aside className="panel side flex flex-col gap-3 p-[22px]" style={{ '--shadow': shadow } as CSSProperties}>
      <div className="flex items-center gap-2">
        <span className="micro">{title}</span>
        <span className="ml-auto text-[13px] font-extrabold text-mute">{d.config.roles.filter((r) => d.teams[player][r]).length}/{d.config.roles.length}</span>
      </div>
      <TeamSlots team={d.teams[player]} roles={d.config.roles} newestRole={newest?.entry.role} newestKey={newest?.n} onSlot={onSlot} />
    </aside>
  )
}

export function TeamSlots({ team, roles, newestRole, newestKey, onSlot, values, wins }: {
  team: Team; roles: RoleKey[]; newestRole?: RoleKey; newestKey?: number; onSlot?: (r: RoleKey) => void
  values?: boolean; wins?: Partial<Record<RoleKey, boolean>>
}) {
  return (
    <ul className="grid gap-3">
      {roles.map((r) => {
        const id = team[r]
        const c = id ? CHAR_BY_ID[id] : null
        if (!c) {
          const content = (
            <>
              <span className="avatar" style={{ width: 34, height: 34, borderWidth: 2, fontSize: 14 }}>?</span>
              <RoleName role={r} className="flex-1 justify-between text-sm font-bold" />
            </>
          )
          return (
            <li key={r}>
              {onSlot ? (
                <div className="slot empty cursor-pointer hover:!border-solid hover:!border-[var(--accent)]" role="button" tabIndex={0}
                  onClick={() => onSlot(r)} onKeyDown={(e) => { if (e.key === 'Enter') onSlot(r) }} aria-label={`Put them in ${CATEGORY_BY_KEY[r].name}`}>{content}</div>
              ) : <div className="slot empty">{content}</div>}
            </li>
          )
        }
        return (
          <li key={r + (r === newestRole ? `-${newestKey}` : '')} className={r === newestRole ? 'slotin rounded-[10px]' : ''}>
            <div className="slot filled">
              <Avatar c={c} size={34} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold leading-tight">{CATEGORY_BY_KEY[r].name}</span>
                <span className="block truncate text-[13px] font-semibold text-mute">{displayName(c)}</span>
              </span>
              {values && <b className="display text-lg tabular-nums" style={{ color: wins?.[r] ? 'var(--win)' : undefined }}>{c.values[r]}</b>}
              <InfoButton id={c.id} small />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** The shared unclaimed pool, grouped by person, filterable and searchable. Identity only. */
function PoolBrowser({ d }: { d: DraftState }) {
  const [q, setQ] = useState('')
  const [anime, setAnime] = useState('')
  const avail = availableIds(d)
  const groups = useMemo(() => {
    const m = new Map<string, Character[]>()
    for (const id of avail) {
      const c = CHAR_BY_ID[id]
      if (anime && c.anime !== anime) continue
      if (q && !`${c.name} ${c.formLabel ?? ''}`.toLowerCase().includes(q.toLowerCase().trim())) continue
      const k = baseOf(c)
      m.set(k, [...(m.get(k) ?? []), c])
    }
    return [...m.values()]
  }, [avail.join(), q, anime])
  return (
    <details className="panel p-5 sm:p-[26px]">
      <summary className="micro min-h-11 cursor-pointer content-center">UNCLAIMED POOL ({avail.length})</summary>
      <p className="text-sm font-semibold text-mute">Everyone still available. You draft only from your palette, but the whole pool is open information.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <input id="pool-search" type="search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} className="h-12 flex-1 rounded-[10px] border-[3px] border-ink bg-card2 px-3 font-semibold" />
        <select id="pool-anime" value={anime} onChange={(e) => setAnime(e.target.value)} className="h-12 rounded-[10px] border-[3px] border-ink bg-card2 px-2 font-semibold">
          <option value="">All anime</option>
          {ANIME.filter((a) => d.config.anime.includes(a.name)).map((a) => <option key={a.name}>{a.name}</option>)}
        </select>
      </div>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-2.5">
        {groups.map((g) => (
          <li key={baseOf(g[0])} className="rounded-[10px] border-2 border-ink bg-card2 p-2">
            {g.length === 1 ? <PoolRow c={g[0]} label={g[0].name} /> : (
              <details>
                <summary className="flex min-h-11 cursor-pointer items-center gap-2">
                  <Avatar c={g[0]} size={34} /><span className="font-extrabold">{g[0].name}</span><span className="text-sm font-semibold text-mute">— {g.length} forms</span>
                </summary>
                <div className="mt-1 grid gap-1 pl-2">{g.map((c) => <PoolRow key={c.id} c={c} label={c.formLabel ?? c.name} />)}</div>
              </details>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}

function PoolRow({ c, label }: { c: Character; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Avatar c={c} size={34} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-extrabold">{label}</p>
        <p className="truncate text-[13px] font-semibold text-mute">{c.anime}</p>
      </div>
      <InfoButton id={c.id} small />
    </div>
  )
}

function Handoff({ who, color, onGo }: { who: string; color: string; onGo: () => void }) {
  return (
    <main className="halftone grid min-h-full place-items-center p-6">
      <div className="panel pop max-w-xl p-8 text-center" style={{ '--shadow': color } as CSSProperties}>
        <p className="micro">PASS THE DEVICE</p>
        <h1 className="headline mt-3 text-[clamp(36px,8vw,64px)] uppercase">Your turn, {who}</h1>
        <button autoFocus onClick={onGo} className="btn accent mt-7">TAP TO CONTINUE →</button>
        <div className="mt-6 flex justify-center"><ThemeToggle /></div>
      </div>
    </main>
  )
}
