// Pure draft logic: no React, plain state objects in and out.
import type { RoleKey } from '../data/categories'
import { CHAR_BY_ID, baseOf, type Character } from '../data/characters'

export type Rng = () => number
export type PlayerIndex = 0 | 1
export type Mode = 'cpu' | 'local'
export type Difficulty = 'easy' | 'normal' | 'hard'

export interface MatchConfig {
  mode: Mode
  anime: string[]
  roles: RoleKey[]
  paletteSize: number
  passBudget: number
  oneFormPerCharacter: boolean
  difficulty: Difficulty
}

export type Team = Partial<Record<RoleKey, string>>

export interface LogEntry {
  player: PlayerIndex
  kind: 'pick' | 'pass'
  characterId?: string
  role?: RoleKey
}

export interface DraftState {
  config: MatchConfig
  /** every character id in this match's pool, claimed or not */
  poolIds: string[]
  claimed: string[]
  teams: [Team, Team]
  passesLeft: [number, number]
  pickIndex: number
  palette: string[]
  /** The latest palette each player was shown (kept after their turn so the other side can still see it). */
  palettes: [string[], string[]]
  log: LogEntry[]
}

export const totalPicks = (config: MatchConfig) => config.roles.length * 2

/** Strict alternation: P1, P2, P1, P2 … — the turn flips after every pick (a pass keeps the turn). */
export function playerForPick(pickIndex: number): PlayerIndex {
  return (pickIndex % 2) as PlayerIndex
}

export const currentPlayer = (s: DraftState) => playerForPick(s.pickIndex)
export const isDraftOver = (s: DraftState) => s.pickIndex >= totalPicks(s.config)

export function poolFor(anime: string[], all: Character[]): Character[] {
  const set = new Set(anime)
  return all.filter((c) => set.has(c.anime))
}

export interface Validation {
  ok: boolean
  message?: string
}

export function validateConfig(config: MatchConfig, all: Character[]): Validation {
  if (config.anime.length === 0) return { ok: false, message: 'Pick at least one anime.' }
  if (config.roles.length < 5) return { ok: false, message: 'Choose at least 5 roles.' }
  if (config.roles.length > 14) return { ok: false, message: 'Choose at most 14 roles.' }
  const pool = poolFor(config.anime, all)
  const need = config.roles.length * 2
  const have = config.oneFormPerCharacter ? new Set(pool.map(baseOf)).size : pool.length
  if (have < need) {
    return {
      ok: false,
      message: `This pool has ${have} ${config.oneFormPerCharacter ? 'distinct characters' : 'characters'}; ${config.roles.length} roles need ${need}. Add another anime or choose fewer roles.`,
    }
  }
  return { ok: true }
}

export function openRoles(team: Team, roles: RoleKey[]): RoleKey[] {
  return roles.filter((r) => !team[r])
}

/** Unclaimed characters that may still be drawn (honours the one-form-per-character rule). */
export function availableIds(s: DraftState): string[] {
  const claimed = new Set(s.claimed)
  const blockedBases = s.config.oneFormPerCharacter ? new Set(s.claimed.map((id) => baseOf(CHAR_BY_ID[id]))) : null
  return s.poolIds.filter((id) => !claimed.has(id) && !(blockedBases && blockedBases.has(baseOf(CHAR_BY_ID[id]))))
}

function sample<T>(arr: T[], n: number, rng: Rng): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a.slice(0, n)
}

export function drawPalette(s: DraftState, rng: Rng): string[] {
  const avail = availableIds(s)
  if (avail.length <= s.config.paletteSize) return avail
  return sample(avail, s.config.paletteSize, rng)
}

export function canPass(s: DraftState): boolean {
  if (isDraftOver(s)) return false
  return s.passesLeft[currentPlayer(s)] > 0 && availableIds(s).length > s.config.paletteSize
}

export function createDraft(config: MatchConfig, all: Character[], rng: Rng): DraftState {
  const s: DraftState = {
    config,
    poolIds: poolFor(config.anime, all).map((c) => c.id),
    claimed: [],
    teams: [{}, {}],
    passesLeft: [config.passBudget, config.passBudget],
    pickIndex: 0,
    palette: [],
    palettes: [[], []],
    log: [],
  }
  s.palette = drawPalette(s, rng)
  s.palettes = [s.palette, []]
  return s
}

export function pass(s: DraftState, rng: Rng): DraftState {
  if (!canPass(s)) throw new Error('Cannot pass now')
  const p = currentPlayer(s)
  const passesLeft = [...s.passesLeft] as [number, number]
  passesLeft[p] -= 1
  const next: DraftState = { ...s, passesLeft, log: [...s.log, { player: p, kind: 'pass' }] }
  // Rejected characters go back to the pool; try a few times to avoid showing the identical set again.
  const prev = new Set(s.palette)
  let palette = drawPalette(next, rng)
  for (let i = 0; i < 5 && palette.every((id) => prev.has(id)); i++) palette = drawPalette(next, rng)
  return { ...next, palette, palettes: withPalette(s.palettes, p, palette) }
}

export function pick(s: DraftState, characterId: string, role: RoleKey, rng: Rng): DraftState {
  if (isDraftOver(s)) throw new Error('Draft is over')
  if (!s.palette.includes(characterId)) throw new Error('Character is not in the current palette')
  const p = currentPlayer(s)
  if (!s.config.roles.includes(role) || s.teams[p][role]) throw new Error('Role is not open')
  const teams = [{ ...s.teams[0] }, { ...s.teams[1] }] as [Team, Team]
  teams[p][role] = characterId
  const next: DraftState = {
    ...s,
    teams,
    claimed: [...s.claimed, characterId],
    pickIndex: s.pickIndex + 1,
    palette: [],
    log: [...s.log, { player: p, kind: 'pick', characterId, role }],
  }
  if (!isDraftOver(next)) {
    next.palette = drawPalette(next, rng)
    next.palettes = withPalette(next.palettes, currentPlayer(next), next.palette)
  }
  return next
}

function withPalette(ps: [string[], string[]], p: PlayerIndex, palette: string[]): [string[], string[]] {
  const out = [...ps] as [string[], string[]]
  out[p] = palette
  return out
}
