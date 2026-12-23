import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CATEGORY_BY_KEY, ROLE_KEYS, type RoleKey } from '../data/categories'
import { CHAR_BY_ID, CHARACTERS, baseOf, type Character } from '../data/characters'
import { useGame } from '../store'
import { useTheme } from '../theme'

export const PLAYER_COLOR = ['var(--p1)', 'var(--p2)'] as const

export function playerName(p: 0 | 1, mode: 'cpu' | 'local') {
  return p === 0 ? 'Player 1' : mode === 'cpu' ? 'Computer' : 'Player 2'
}

function initials(name: string) {
  const parts = name.replace(/[“”"]/g, '').split(/\s+/).filter((w) => /^[A-Z]/.test(w))
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** Index of this form within its person's forms (0 = first/base), used for the power-up marks. */
function formRank(c: Character) {
  if (!c.baseCharacterId) return 0
  return CHARACTERS.filter((x) => x.baseCharacterId === c.baseCharacterId).findIndex((x) => x.id === c.id)
}

/** Text colour that reads on an accent hue in light mode (dark mode uses brightened hues with dark text). */
export function onAccent(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.36 ? '#111111' : '#FFFFFF'
}

/** CSS vars that give an element its character's accent (see .acc in index.css). */
export const accentVars = (c: Character) => ({ '--a': c.accentColor, '--on-a': onAccent(c.accentColor) }) as CSSProperties

/** Generated placeholder portrait (no official art): accent circle, initials, a bolt per power-up form. */
export function Avatar({ c, size = 64, dashed = false }: { c: Character; size?: number; dashed?: boolean }) {
  const rank = formRank(c)
  const style = { ...accentVars(c), width: size, height: size, fontSize: Math.round(size * 0.32), borderWidth: size < 48 ? 2 : 3 } as CSSProperties
  if (c.imageUrl) return <Portrait c={c} style={style} />
  return (
    <span className={`avatar acc ${dashed ? 'border-dashed' : ''}`} style={style} role="img" aria-label={c.name}>
      {initials(c.name)}
      {rank > 0 && (
        <span className="absolute bottom-[8%] right-[10%] flex gap-px" aria-hidden="true">
          {Array.from({ length: Math.min(rank, 4) }, (_, i) => (
            <svg key={i} viewBox="0 0 10 14" width={Math.max(6, size * 0.1)} height={Math.max(8, size * 0.14)}><path d="M6 0 1 8h3l-1 6 5-8H5l1-6z" fill="currentColor" /></svg>
          ))}
        </span>
      )}
    </span>
  )
}

/** Saved AniList portrait; falls back to the initials placeholder if the image can't load (offline, blocked host). */
function Portrait({ c, style }: { c: Character; style: CSSProperties }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Avatar c={{ ...c, imageUrl: '' }} size={Number(style.width)} />
  return (
    <span className="avatar acc" style={style} role="img" aria-label={c.name}>
      <img src={c.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-full w-full object-cover object-top" />
    </span>
  )
}

/** Pill-shaped ink chip with the anime (and form) name. */
export function AnimeBadge({ c, withForm = false }: { c: Character; withForm?: boolean }) {
  return <span className="chip">{withForm && c.formLabel ? `${c.anime} · ${c.formLabel}` : c.anime}</span>
}

export function InfoButton({ id, label, small = false }: { id: string; label?: string; small?: boolean }) {
  const showInfo = useGame((s) => s.showInfo)
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); showInfo(id) }}
      aria-label={label ?? `About ${CHAR_BY_ID[id].name}`}
      className={`grid shrink-0 place-items-center rounded-full border-2 border-ink bg-card font-extrabold ${small ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm'}`}
    >?</button>
  )
}

/** Light/dark switch shown in the header (persists; defaults to the system setting). */
export function ThemeToggle() {
  const { mode, toggle } = useTheme()
  const dark = mode === 'dark'
  return (
    <button type="button" onClick={toggle} className="ctrl round min-h-11 cursor-pointer" aria-pressed={dark}
      aria-label={dark ? 'Dark mode on. Switch to light mode' : 'Light mode on. Switch to dark mode'}>
      <span className="h-4 w-4 rounded-full border-2 border-ink" style={{ background: dark ? '#2B2438' : '#FFD23F' }} />
      <span>{dark ? 'DARK' : 'LIGHT'}</span>
    </button>
  )
}

/** A role name with an inline "?" that pops its one-line definition without leaving the screen. */
export function RoleName({ role, className = '' }: { role: RoleKey; className?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  const cat = CATEGORY_BY_KEY[role]
  return (
    <span ref={ref} className={`relative inline-flex items-center gap-1 ${className}`}>
      <span>{cat.name}</span>
      <button
        type="button"
        aria-expanded={open}
        aria-label={`What is ${cat.name}?`}
        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}
        className="qdot"
      >?</button>
      {open && (
        <span role="tooltip" className="pop absolute left-0 top-full z-30 mt-2 w-64 rounded-xl border-[3px] border-ink bg-card p-3 text-left font-sans text-sm font-medium normal-case leading-snug tracking-normal text-ink shadow-[4px_4px_0_var(--ink)]">
          <b className="block">{cat.name}</b>{cat.meaning}
        </span>
      )}
    </span>
  )
}

export function StatBars({ c, highlight }: { c: Character; highlight?: RoleKey[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
      {ROLE_KEYS.map((k) => {
        const v = c.values[k]
        const on = !highlight || highlight.includes(k)
        return (
          <li key={k} className={`grid grid-cols-[7.5rem_minmax(0,1fr)_2rem] items-center gap-2 text-sm ${on ? '' : 'opacity-45'}`}>
            <RoleName role={k} />
            <span className="acc h-3 overflow-hidden rounded-full border-2 border-ink bg-card2" style={accentVars(c)}>
              <span className="block h-full" style={{ width: `${v}%`, background: 'var(--ac)' }} />
            </span>
            <b className="text-right tabular-nums">{v}</b>
          </li>
        )
      })}
    </ul>
  )
}

export function Button({ children, onClick, kind = 'primary', disabled, className = '', type = 'button' }: {
  children: ReactNode; onClick?: () => void; kind?: 'primary' | 'ghost' | 'accent'; disabled?: boolean; className?: string; type?: 'button' | 'submit'
}) {
  const styles = { primary: 'inkfill', ghost: '', accent: 'accent' }[kind]
  return <button type={type} disabled={disabled} onClick={onClick} className={`btn ${styles} ${className}`}>{children}</button>
}

export function ScreenHeader({ title, step, onBack }: { title: string; step?: string; onBack?: () => void }) {
  return (
    <header className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-4 px-4 pt-7 sm:px-11">
      {onBack && <button onClick={onBack} className="iconbtn" aria-label="Back">←</button>}
      {step && <span className="tag-ink">{step.toUpperCase()}</span>}
      <h1 className="headline text-[clamp(26px,4vw,40px)] uppercase">{title}</h1>
      <span className="ml-auto"><ThemeToggle /></span>
    </header>
  )
}

/** Modal with a character's Codex entry; opened from any "?" without touching game state. */
export function InfoModal() {
  const id = useGame((s) => s.infoId)
  // No peeking: while a draft is in progress the lookup shows identity and bio only, never numbers.
  const inDraft = useGame((s) => s.screen === 'draft')
  const showInfo = useGame((s) => s.showInfo)
  useEffect(() => {
    if (!id) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && showInfo(null)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [id, showInfo])
  if (!id) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-3" onClick={() => showInfo(null)}>
      <div role="dialog" aria-modal="true" className="panel pop max-h-[92%] w-full max-w-2xl overflow-y-auto p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex justify-end"><Button kind="ghost" onClick={() => showInfo(null)}>CLOSE</Button></div>
        <CodexEntry initialId={id} showStats={!inDraft} />
      </div>
    </div>
  )
}

/** A person's Codex entry with a tab per form. */
export function CodexEntry({ initialId, showStats = true }: { initialId: string; showStats?: boolean }) {
  const first = CHAR_BY_ID[initialId]
  const forms = CHARACTERS.filter((c) => baseOf(c) === baseOf(first))
  const [cur, setCur] = useState(initialId)
  useEffect(() => setCur(initialId), [initialId])
  const c = CHAR_BY_ID[cur] ?? first
  return (
    <article>
      <div className="flex items-center gap-4">
        <Avatar c={c} size={88} />
        <div>
          <h2 className="display text-[clamp(22px,3vw,30px)] uppercase">{c.name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2"><AnimeBadge c={c} />{c.formLabel && <span className="text-sm font-semibold text-mute">{c.formLabel}</span>}</div>
        </div>
      </div>
      {forms.length > 1 && (
        <div role="tablist" className="mt-4 flex flex-wrap gap-2">
          {forms.map((f) => (
            <button key={f.id} role="tab" aria-selected={f.id === c.id} onClick={() => setCur(f.id)}
              className={`rolepill ${f.id === c.id ? '!bg-ink !text-bg' : ''}`}>
              {f.formLabel ?? 'Base'}
            </button>
          ))}
        </div>
      )}
      <p className="mt-4 max-w-[65ch]">{c.bio}</p>
      {showStats ? (
        <>
          <h3 className="micro mb-3 mt-6">Role values (0–100)</h3>
          <StatBars c={c} />
        </>
      ) : (
        <p className="mt-5 rounded-xl border-[3px] border-dashed border-ink bg-card2 p-3 text-sm font-semibold">Role values stay hidden during the draft. They’re revealed in the clash, and you can study them in the Codex between matches.</p>
      )}
    </article>
  )
}
