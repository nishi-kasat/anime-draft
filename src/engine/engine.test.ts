import { describe, expect, it } from 'vitest'
import { CATEGORIES, QUICK_MATCH_ROLES, ROLE_KEYS } from '../data/categories'
import { ANIME, CHARACTERS, CHAR_BY_ID, baseOf } from '../data/characters'
import { decide, urgency } from './ai'
import { resolveClash, teamTotal } from './clash'
import {
  availableIds, canPass, createDraft, currentPlayer, isDraftOver, pass, pick, playerForPick, validateConfig,
  type MatchConfig, type Team,
} from './draft'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}

const cfg = (o: Partial<MatchConfig> = {}): MatchConfig => ({
  mode: 'cpu', anime: ['Naruto', 'One Piece', 'My Hero Academia'], roles: QUICK_MATCH_ROLES,
  paletteSize: 3, passBudget: 3, oneFormPerCharacter: false, difficulty: 'normal', ...o,
})

describe('data', () => {
  it('has 14 categories and unique character ids with full stat lines', () => {
    expect(CATEGORIES).toHaveLength(14)
    expect(new Set(CHARACTERS.map((c) => c.id)).size).toBe(CHARACTERS.length)
    for (const c of CHARACTERS) for (const r of ROLE_KEYS) expect(c.values[r]).toBeTypeOf('number')
  })
  it('lets every single anime support at least a 5-role match', () => {
    for (const a of ANIME) expect(validateConfig(cfg({ anime: [a.name], roles: QUICK_MATCH_ROLES.slice(0, 5) }), CHARACTERS).ok).toBe(true)
  })
  it('has no duplicate name/form within an anime and only uses form labels for people with several forms', () => {
    const keys = CHARACTERS.map((c) => `${c.anime}|${c.name}|${c.formLabel ?? ''}`)
    expect(new Set(keys).size).toBe(keys.length)
    for (const c of CHARACTERS.filter((x) => x.formLabel)) {
      expect(CHARACTERS.filter((x) => x.baseCharacterId === c.baseCharacterId).length).toBeGreaterThan(1)
    }
  })
  it('keeps the design doc sample values', () => {
    expect(CHAR_BY_ID['naruto-uzumaki-hokage'].values.captain).toBe(95)
    expect(CHAR_BY_ID['tony-tony-chopper'].values.medic).toBe(98)
    expect(CHAR_BY_ID['naruto-uzumaki-baryon'].values.tank).toBe(50)
  })
})

describe('draft', () => {
  it('strictly alternates turns', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(playerForPick)).toEqual([0, 1, 0, 1, 0, 1, 0, 1])
  })
  it('never gives anyone two picks in a row, with passes, across many full CPU-vs-CPU drafts', () => {
    let drafts = 0
    let passes = 0
    for (let seed = 1; seed <= 40; seed++) {
      const rng = seeded(seed)
      const roles = seed % 2 ? QUICK_MATCH_ROLES : [...ROLE_KEYS]
      let s = createDraft(cfg({ roles, passBudget: 10, paletteSize: 2 + (seed % 5), difficulty: 'hard' }), CHARACTERS, rng)
      let turnOwner = currentPlayer(s)
      while (!isDraftOver(s)) {
        const d = decide(s, rng)
        if (d.kind === 'pass') {
          s = pass(s, rng)
          passes++
          expect(currentPlayer(s)).toBe(turnOwner) // a pass keeps the turn
        } else {
          s = pick(s, d.characterId, d.role, rng)
          if (!isDraftOver(s)) {
            expect(currentPlayer(s)).not.toBe(turnOwner) // a pick hands it over
            turnOwner = currentPlayer(s)
          }
        }
      }
      const picks = s.log.filter((l) => l.kind === 'pick').map((l) => l.player)
      expect(picks).toHaveLength(roles.length * 2)
      for (let i = 1; i < picks.length; i++) expect(picks[i]).not.toBe(picks[i - 1])
      expect(picks[0]).toBe(0)
      drafts++
    }
    expect(drafts).toBe(40)
    expect(passes).toBeGreaterThan(0) // passes really happened in these drafts
  })
  it('blocks pools that are too small', () => {
    const v = validateConfig(cfg({ anime: ['Death Note'], roles: [...ROLE_KEYS] }), CHARACTERS)
    expect(v.ok).toBe(false)
    expect(v.message).toMatch(/Add another anime or choose fewer roles/)
  })
  it('runs a full draft to completion with roles × 2 picks', () => {
    const rng = seeded(1)
    let s = createDraft(cfg(), CHARACTERS, rng)
    let guard = 0
    while (!isDraftOver(s) && guard++ < 500) {
      const d = decide(s, rng)
      s = d.kind === 'pass' ? pass(s, rng) : pick(s, d.characterId, d.role, rng)
    }
    expect(isDraftOver(s)).toBe(true)
    expect(s.claimed).toHaveLength(QUICK_MATCH_ROLES.length * 2)
    for (const t of s.teams) for (const r of QUICK_MATCH_ROLES) expect(t[r]).toBeDefined()
    expect(s.passesLeft.every((p) => p >= 0)).toBe(true)
  })
  it('spends passes and disables passing at zero', () => {
    const rng = seeded(2)
    let s = createDraft(cfg({ passBudget: 1 }), CHARACTERS, rng)
    expect(canPass(s)).toBe(true)
    s = pass(s, rng)
    expect(s.passesLeft[0]).toBe(0)
    expect(canPass(s)).toBe(false)
    expect(() => pass(s, rng)).toThrow()
  })
  it('shows every remaining character and disables passing when the pool is no bigger than the palette', () => {
    const rng = seeded(3)
    let s = createDraft(cfg({ paletteSize: 6 }), CHARACTERS, rng)
    s = { ...s, claimed: s.poolIds.slice(0, s.poolIds.length - 5) }
    expect(availableIds(s)).toHaveLength(5)
    expect(canPass(s)).toBe(false)
  })
  it('one-form-per-character removes sibling forms from future draws', () => {
    const rng = seeded(4)
    let s = createDraft(cfg({ anime: ['Naruto'], roles: QUICK_MATCH_ROLES.slice(0, 5), oneFormPerCharacter: true }), CHARACTERS, rng)
    s = { ...s, palette: ['naruto-uzumaki-genin'] }
    s = pick(s, 'naruto-uzumaki-genin', s.config.roles[0], rng)
    expect(availableIds(s).some((id) => baseOf(CHAR_BY_ID[id]) === 'naruto-uzumaki')).toBe(false)
  })
  it('keeps each player’s latest palette visible to both sides', () => {
    const rng = seeded(7)
    let s = createDraft(cfg(), CHARACTERS, rng)
    const p1Palette = s.palette
    expect(s.palettes[0]).toEqual(p1Palette)
    s = pick(s, p1Palette[0], 'captain', rng) // P1 picks; now P2's turn
    expect(s.palettes[0]).toEqual(p1Palette) // P1's palette is still on record
    expect(s.palettes[1]).toEqual(s.palette) // P2's current palette is public
    const before = s.palette
    s = pass(s, rng)
    expect(s.palettes[1]).toEqual(s.palette)
    expect(s.palettes[1]).not.toEqual(before)
    expect(s.log.at(-1)).toEqual({ player: 1, kind: 'pass' })
  })
  it('rejects picks outside the palette or into filled roles', () => {
    const rng = seeded(5)
    const s = createDraft(cfg(), CHARACTERS, rng)
    const outside = s.poolIds.find((id) => !s.palette.includes(id))!
    expect(() => pick(s, outside, 'captain', rng)).toThrow()
    const s2 = pick(s, s.palette[0], 'captain', rng) // P1
    expect(currentPlayer(s2)).toBe(1)
  })
})

describe('ai', () => {
  it('urgency is best minus second-best', () => {
    expect(urgency('medic', ['tony-tony-chopper', 'sakura-haruno', 'nami'])).toBe(3)
  })
})

describe('clash', () => {
  const roles = ['captain', 'medic', 'striker', 'tank', 'guide'] as const
  it('awards roles by higher value, ties to nobody', () => {
    const a: Team = { captain: 'monkey-d-luffy', medic: 'tony-tony-chopper', striker: 'nami', tank: 'nami', guide: 'nami' }
    const b: Team = { captain: 'all-might', medic: 'sakura-haruno', striker: 'katsuki-bakugo', tank: 'nami', guide: 'kakashi-hatake' }
    const r = resolveClash([a, b], [...roles])
    expect(r.rounds.map((x) => x.winner)).toEqual([0, 0, 1, null, 1])
    expect(r.wins).toEqual([2, 2])
    expect(r.decidedBy).toBe('tiebreak')
    expect(r.totals).toEqual([teamTotal(a, [...roles]), teamTotal(b, [...roles])])
  })
  it('identical teams draw', () => {
    const t: Team = { captain: 'nami', medic: 'nami', striker: 'nami', tank: 'nami', guide: 'nami' }
    const r = resolveClash([t, t], [...roles])
    expect(r.decidedBy).toBe('draw')
    expect(r.winner).toBeNull()
  })
})
