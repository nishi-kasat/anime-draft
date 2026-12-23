import type { CSSProperties } from 'react'
import { CHARACTERS, ANIME } from '../data/characters'
import { AnimeBadge, Avatar, ThemeToggle, accentVars } from '../components/ui'
import { useGame } from '../store'

const FEATURED = ['monkey-d-luffy', 'satoru-gojo', 'naruto-uzumaki-sage']

export default function ModeSelect() {
  const { setConfig, go, config } = useGame()
  const start = (mode: 'cpu' | 'local') => { setConfig({ mode }); go('anime') }
  const featured = FEATURED.map((id) => CHARACTERS.find((c) => c.id === id)!)
  return (
    <main className="halftone min-h-full pb-14">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 pt-8 sm:px-11">
        <span className="tag-ink">{ANIME.length} ANIME · {CHARACTERS.length} FORMS</span>
        <ThemeToggle />
      </header>

      <section className="mx-auto mt-8 grid max-w-[1280px] items-center gap-10 px-4 sm:px-11 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div>
          <h1 className="headline text-[clamp(44px,7.5vw,84px)]">ANIME DRAFT ARENA</h1>
          <p className="mt-5 max-w-[46ch] text-lg font-semibold">
            Draft heroes into Captain, Medic, Tank and more from a random palette — no stats, just what you know about them. Then watch the teams clash role by role.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button onClick={() => start('cpu')} className="btn accent !text-base">PLAY VS CPU →</button>
            <button onClick={() => start('local')} className="btn !text-base">2 PLAYERS · ONE DEVICE</button>
          </div>
        </div>
        <div className="panel p-5 sm:p-[26px]" aria-hidden="true">
          <p className="micro">TONIGHT’S PALETTE</p>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-5">
            {featured.map((c, i) => (
              <div key={c.id} className="pcard acc" style={{ ...accentVars(c), '--tilt': i % 2 ? '2deg' : '-2deg' } as CSSProperties}>
                <span className="stripe" />
                <Avatar c={c} size={72} />
                <span className="text-[15px] font-extrabold leading-tight">{c.name}</span>
                <AnimeBadge c={c} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-14 grid max-w-[1280px] gap-7 px-4 sm:px-11 md:grid-cols-3">
        <Tile title="CHARACTER CODEX" text={`Look up any of the ${CHARACTERS.length} draftable forms — bio and all 14 role values.`} onClick={() => go('codex')} />
        <Tile title="HOW TO PLAY" text="Palettes, passes, turn order, and how a clash is won." onClick={() => go('help')} />
        <div className="panel side p-6" style={{ '--shadow': 'var(--accent)' } as CSSProperties}>
          <h2 className="micro">LAST SETUP</h2>
          <p className="mt-2 font-semibold">{config.anime.length} anime · {config.roles.length} roles · palette {config.paletteSize} · {config.passBudget} passes</p>
          <button className="btn mt-4" onClick={() => go('anime')}>EDIT SETUP</button>
        </div>
      </section>
    </main>
  )
}

function Tile({ title, text, onClick }: { title: string; text: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="panel p-6 text-left transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5">
      <h2 className="display text-xl">{title} →</h2>
      <p className="mt-2 font-semibold text-mute">{text}</p>
    </button>
  )
}
