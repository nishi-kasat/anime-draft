import { create } from 'zustand'
import { QUICK_MATCH_ROLES, ROLE_KEYS, type RoleKey } from './data/categories'
import { ANIME, CHARACTERS } from './data/characters'
import { createDraft, pass, pick, type DraftState, type MatchConfig } from './engine/draft'

export type Screen = 'home' | 'anime' | 'roles' | 'draft' | 'clash' | 'result' | 'codex' | 'help'

export interface GameState {
  screen: Screen
  config: MatchConfig
  draft: DraftState | null
  /** local 2P: show the pass-the-device screen before the next human turn */
  handoff: boolean
  /** clash reveal progress (number of roles revealed) */
  revealed: number
}

interface Actions {
  go: (s: Screen) => void
  setConfig: (c: Partial<MatchConfig>) => void
  toggleAnime: (a: string) => void
  toggleRole: (r: RoleKey) => void
  startDraft: () => void
  doPick: (id: string, role: RoleKey) => void
  doPass: () => void
  endHandoff: () => void
  setRevealed: (n: number) => void
  rematch: () => void
  infoId: string | null
  showInfo: (id: string | null) => void
  restore: (s: Partial<GameState>) => void
}

const rng = Math.random
const CONFIG_KEY = 'ada.lastConfig.v1'

const DEFAULT_CONFIG: MatchConfig = {
  mode: 'cpu',
  anime: ANIME.map((a) => a.name),
  roles: QUICK_MATCH_ROLES,
  paletteSize: 3,
  passBudget: 3,
  oneFormPerCharacter: false,
  difficulty: 'normal',
}

function loadConfig(): MatchConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY)
    if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) }
  } catch { /* storage unavailable */ }
  return DEFAULT_CONFIG
}

function saveConfig(c: MatchConfig) {
  try { localStorage.setItem(CONFIG_KEY, JSON.stringify(c)) } catch { /* ignore */ }
}

const afterMove = (d: DraftState) => (d.pickIndex >= d.config.roles.length * 2 ? 'clash' : 'draft') as Screen

export const useGame = create<GameState & Actions>((set, get) => ({
  screen: 'home',
  config: loadConfig(),
  draft: null,
  handoff: false,
  revealed: 0,

  go: (screen) => set({ screen }),
  setConfig: (c) => {
    const config = { ...get().config, ...c }
    saveConfig(config)
    set({ config })
  },
  toggleAnime: (a) => {
    const cur = get().config.anime
    get().setConfig({ anime: cur.includes(a) ? cur.filter((x) => x !== a) : ANIME.map((x) => x.name).filter((n) => n === a || cur.includes(n)) })
  },
  toggleRole: (r) => {
    const cur = get().config.roles
    // keep roles in the canonical category order, which is also the reveal order
    const next = ROLE_KEYS.filter((k) => (k === r ? !cur.includes(r) : cur.includes(k)))
    get().setConfig({ roles: next })
  },
  startDraft: () => {
    const draft = createDraft(get().config, CHARACTERS, rng)
    set({ draft, screen: 'draft', handoff: false, revealed: 0 })
  },
  doPick: (id, role) => {
    const d = get().draft
    if (!d) return
    const next = pick(d, id, role, rng)
    const screen = afterMove(next)
    // Strict alternation: every pick hands the turn over, so local play always shows the pass-the-device screen.
    const handoff = screen === 'draft' && next.config.mode === 'local'
    set({ draft: next, screen, handoff, revealed: 0 })
  },
  doPass: () => {
    const d = get().draft
    if (d) set({ draft: pass(d, rng) })
  },
  endHandoff: () => set({ handoff: false }),
  setRevealed: (revealed) => set({ revealed }),
  rematch: () => get().startDraft(),
  infoId: null,
  showInfo: (infoId) => set({ infoId }),
  restore: (s) => set(s),
}))

export const snapshotState = (): GameState => {
  const { screen, config, draft, handoff, revealed } = useGame.getState()
  return { screen, config, draft, handoff, revealed }
}
