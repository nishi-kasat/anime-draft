// AI opponent: urgency-weighted pick score with noise, palette-constrained like a human.
import type { RoleKey } from '../data/categories'
import { CHAR_BY_ID } from '../data/characters'
import { availableIds, canPass, currentPlayer, openRoles, type Difficulty, type DraftState, type Rng } from './draft'

export const URGENCY_WEIGHT = 0.6
export const NOISE: Record<Difficulty, number> = { easy: 0.16, normal: 0.08, hard: 0.03 }
const KEEP_BASE: Record<Difficulty, number> = { easy: 45, normal: 50, hard: 55 }

/** urgency(role) = bestRemainingValue(role) − secondBestRemainingValue(role), over the whole visible pool. */
export function urgency(role: RoleKey, poolIds: string[]): number {
  let best = 0
  let second = 0
  for (const id of poolIds) {
    const v = CHAR_BY_ID[id].values[role]
    if (v > best) {
      second = best
      best = v
    } else if (v > second) second = v
  }
  return best - second
}

export interface Candidate {
  characterId: string
  role: RoleKey
  value: number
  score: number
}

/** Noisy pickScore for every (palette character, open role) pair, best first. */
export function scorePalette(s: DraftState, rng: Rng): Candidate[] {
  const p = currentPlayer(s)
  const roles = openRoles(s.teams[p], s.config.roles)
  const pool = availableIds(s)
  const urg = Object.fromEntries(roles.map((r) => [r, urgency(r, pool)])) as Record<RoleKey, number>
  const noise = NOISE[s.config.difficulty]
  const out: Candidate[] = []
  for (const id of s.palette) {
    for (const role of roles) {
      const value = CHAR_BY_ID[id].values[role]
      const base = value + URGENCY_WEIGHT * urg[role]
      out.push({ characterId: id, role, value, score: base * (1 + (rng() * 2 - 1) * noise) })
    }
  }
  return out.sort((a, b) => b.score - a.score)
}

export type AiDecision = { kind: 'pick'; characterId: string; role: RoleKey } | { kind: 'pass' }

/** Keep the best candidate if it clears a "good enough" bar (midpoint, nudged up for urgent roles); otherwise pass if allowed. */
export function decide(s: DraftState, rng: Rng): AiDecision {
  const ranked = scorePalette(s, rng)
  const best = ranked[0]
  const pool = availableIds(s)
  const threshold = KEEP_BASE[s.config.difficulty] + 0.5 * urgency(best.role, pool)
  if (best.value < threshold && canPass(s)) return { kind: 'pass' }
  return { kind: 'pick', characterId: best.characterId, role: best.role }
}
