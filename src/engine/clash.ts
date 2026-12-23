// Clash resolution: deterministic per-role comparison, tiebreak, draw.
import type { RoleKey } from '../data/categories'
import { CHAR_BY_ID } from '../data/characters'
import type { Team } from './draft'

export interface RoleResult {
  role: RoleKey
  ids: [string, string]
  values: [number, number]
  winner: 0 | 1 | null
}

export interface ClashResult {
  rounds: RoleResult[]
  wins: [number, number]
  ties: number
  /** Only meaningful when wins are equal: each full roster summed across every in-play role. */
  totals: [number, number]
  decidedBy: 'roles' | 'tiebreak' | 'draw'
  winner: 0 | 1 | null
}

export function teamTotal(team: Team, roles: RoleKey[]): number {
  let sum = 0
  for (const r of roles) {
    const id = team[r]
    if (!id) continue
    for (const r2 of roles) sum += CHAR_BY_ID[id].values[r2]
  }
  return sum
}

export function resolveClash(teams: [Team, Team], roles: RoleKey[]): ClashResult {
  const rounds: RoleResult[] = roles.map((role) => {
    const ids = [teams[0][role]!, teams[1][role]!] as [string, string]
    const values = [CHAR_BY_ID[ids[0]].values[role], CHAR_BY_ID[ids[1]].values[role]] as [number, number]
    const winner = values[0] > values[1] ? 0 : values[1] > values[0] ? 1 : null
    return { role, ids, values, winner }
  })
  const wins: [number, number] = [0, 0]
  let ties = 0
  for (const r of rounds) r.winner === null ? ties++ : wins[r.winner]++
  const totals: [number, number] = [teamTotal(teams[0], roles), teamTotal(teams[1], roles)]
  if (wins[0] !== wins[1]) return { rounds, wins, ties, totals, decidedBy: 'roles', winner: wins[0] > wins[1] ? 0 : 1 }
  if (totals[0] !== totals[1]) return { rounds, wins, ties, totals, decidedBy: 'tiebreak', winner: totals[0] > totals[1] ? 0 : 1 }
  return { rounds, wins, ties, totals, decidedBy: 'draw', winner: null }
}
