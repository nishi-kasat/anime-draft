export const ROLE_KEYS = [
  'captain', 'viceCaptain', 'striker', 'tank', 'medic', 'guide', 'scout',
  'support', 'saboteur', 'berserker', 'specialist', 'veteran', 'rookie', 'enforcer',
] as const

export type RoleKey = (typeof ROLE_KEYS)[number]

export interface Category {
  key: RoleKey
  name: string
  abbr: string
  meaning: string
}

/** Single source of truth for role names and definitions (Help screen + every inline "?" tooltip). */
export const CATEGORIES: Category[] = [
  { key: 'captain', name: 'Captain', abbr: 'Cpt', meaning: 'The team’s leader and figurehead — overall combat power and command presence.' },
  { key: 'viceCaptain', name: 'Vice-Captain', abbr: 'VC', meaning: 'Second-in-command; near-Captain-level power with one clear signature strength.' },
  { key: 'striker', name: 'Striker', abbr: 'Str', meaning: 'Primary damage dealer; raw offensive output in a straight fight.' },
  { key: 'tank', name: 'Tank', abbr: 'Tnk', meaning: 'Durability and damage absorption; built to take hits and keep standing.' },
  { key: 'medic', name: 'Medic', abbr: 'Med', meaning: 'Healing, recovery, and keeping allies alive.' },
  { key: 'guide', name: 'Guide', abbr: 'Gde', meaning: 'Mentor or strategist; tactical wisdom and the ability to direct others.' },
  { key: 'scout', name: 'Scout', abbr: 'Sct', meaning: 'Speed, agility, and battlefield awareness.' },
  { key: 'support', name: 'Support', abbr: 'Sup', meaning: 'Utility and buffs that enable teammates.' },
  { key: 'saboteur', name: 'Saboteur', abbr: 'Sab', meaning: 'Stealth, trickery, and underhanded tactics.' },
  { key: 'berserker', name: 'Berserker', abbr: 'Brk', meaning: 'Unleashed power; strongest when pushed past their limit.' },
  { key: 'specialist', name: 'Specialist', abbr: 'Spc', meaning: 'A unique, hard-to-counter signature ability — a niche “win condition”.' },
  { key: 'veteran', name: 'Veteran', abbr: 'Vet', meaning: 'Battle experience and composure under pressure.' },
  { key: 'rookie', name: 'Rookie', abbr: 'Rok', meaning: 'Growth potential and underdog spirit; younger characters who punch above their weight.' },
  { key: 'enforcer', name: 'Enforcer', abbr: 'Enf', meaning: 'Raw physical strength and intimidation — the muscle.' },
]

export const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c])) as Record<RoleKey, Category>

export const QUICK_MATCH_ROLES: RoleKey[] = ['captain', 'viceCaptain', 'striker', 'tank', 'medic', 'guide', 'support']
export const MIN_ROLES = 5
export const MAX_ROLES = 14
