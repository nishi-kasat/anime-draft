/**
 * One-off portrait resolver. Run with:  npm run portraits
 *
 * Looks every character up on AniList (by name + anime) and saves confident matches to
 * src/data/portraits.json as static data. The app never calls AniList at play time.
 *
 * It never guesses. A character is resolved only when exactly one AniList character has the
 * same name AND appears in the right anime AND has a real portrait. Everything else is written
 * to PORTRAIT-REVIEW.md with the reason and AniList's closest suggestion, and keeps the
 * coloured placeholder until you add it to src/data/portraits.overrides.json.
 */
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { CHARACTERS, baseOf, type Character } from '../src/data/characters'

const ENDPOINT = 'https://graphql.anilist.co'
const BATCH = 10
const OUT = 'src/data/portraits.json'
const OVERRIDES = 'src/data/portraits.overrides.json'
const REPORT = 'PORTRAIT-REVIEW.md'
const CACHE = 'scripts/.anilist-cache.json' // raw search results, so an interrupted run resumes

/** How each anime's titles appear on AniList (romaji or English), lower-case substrings. */
const TITLES: Record<string, string[]> = {
  Naruto: ['naruto', 'boruto'],
  'One Piece': ['one piece'],
  'My Hero Academia': ['boku no hero', 'my hero academia'],
  'Dragon Ball': ['dragon ball'],
  'Black Clover': ['black clover'],
  'Tokyo Revengers': ['tokyo revengers'],
  'Tokyo Ghoul': ['tokyo ghoul'],
  'Jujutsu Kaisen': ['jujutsu kaisen'],
  'Demon Slayer': ['kimetsu no yaiba', 'demon slayer'],
  'Attack on Titan': ['shingeki no kyojin', 'attack on titan'],
  'Hunter x Hunter': ['hunter x hunter', 'hunter×hunter', 'hunter × hunter'],
  Bleach: ['bleach'],
  'Fullmetal Alchemist: Brotherhood': ['fullmetal alchemist', 'hagane no renkinjutsushi'],
  'One Punch Man': ['one punch', 'one-punch', 'onepunch'],
  'Chainsaw Man': ['chainsaw man'],
  'Death Note': ['death note'],
  'Solo Leveling': ['solo leveling', 'ore dake level'],
  'Spy x Family': ['spy x family', 'spy×family', 'spy family'],
}

/** Search names where the roster's display name isn't how AniList lists the person. */
const SEARCH_AS: Record<string, string> = {
  'l-lawliet': 'L Lawliet',
  marco: 'Marco',
  grumman: 'Grumman',
  'lumiere-silvamillion': 'Lumiere Silvamillion Clover',
  'king-alber': 'King',
  // MHA heroes/villains are listed on AniList under their civilian names.
  'present-mic': 'Hizashi Yamada',
  midnight: 'Nemuri Kayama',
  'best-jeanist': 'Tsunagu Hakamada',
  'mr-compress': 'Atsuhiro Sako',
  stain: 'Chizome Akaguro',
}

type Candidate = { id: number; name: { full: string; alternative: (string | null)[] | null }; image: { large: string }; media: { nodes: { title: { romaji: string | null; english: string | null } }[] } }

/** Roster name with nicknames removed: "Nagato (Pain)" → "Nagato", 'Edward “Whitebeard” Newgate' → "Edward Newgate". */
function searchName(c: Character) {
  return SEARCH_AS[c.id] ?? c.name.replace(/\s*\([^)]*\)/g, '').replace(/\s*[“"][^”"]*[”"]/g, '').replace(/\s+/g, ' ').trim()
}

/** Name as a sorted token list: folds AniList's long vowels (Gokuu → goku), ignores hyphens (Tae-Shik → taeshik)
 *  and drops a lone middle initial when at least two other parts remain (Monkey D. Luffy → luffy monkey). */
function tokenList(s: string) {
  let t = s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’'.-]/g, '').replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/).filter(Boolean).map((w) => w.replace(/ou/g, 'o').replace(/uu/g, 'u').replace(/oo/g, 'o').replace(/ii/g, 'i').replace(/ei/g, 'e'))
  if (t.filter((w) => w.length > 1).length >= 2) t = t.filter((w) => w.length > 1)
  return t.sort()
}
const tokens = (s: string) => tokenList(s).join(' ')

const inAnime = (cand: Candidate, anime: string) =>
  cand.media.nodes.some((n) => [n.title.romaji, n.title.english].some((t) => t && TITLES[anime].some((k) => t.toLowerCase().includes(k))))

const candNames = (cand: Candidate) => [cand.name.full, ...(cand.name.alternative ?? [])].filter((n): n is string => !!n)
const sameName = (cand: Candidate, q: string) => candNames(cand).some((n) => tokens(n) === tokens(q))
/** The whole roster name appears in AniList's name plus exactly one extra word (usually a family name): Goten → Goten Son. */
const nameWithin = (cand: Candidate, q: string) => {
  const want = tokenList(q)
  return candNames(cand).some((n) => { const have = tokenList(n); return have.length === want.length + 1 && want.every((w) => have.includes(w)) })
}

/** Other ways AniList may spell a name that returned nothing: swapped order, family/given name alone, long vowels. */
function variants(q: string): string[] {
  const parts = q.split(' ')
  const out = new Set<string>()
  if (parts.length >= 2) {
    out.add([...parts].reverse().join(' '))
    out.add(parts[parts.length - 1])
    out.add(parts[0])
  }
  out.add(q.replace(/o(?![u])/g, 'ou'))
  out.add(q.replace(/u(?![u])/g, 'uu'))
  out.delete(q)
  return [...out].filter((v) => v.length > 1)
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function query(names: string[]): Promise<Candidate[][]> {
  const vars = Object.fromEntries(names.map((n, i) => [`s${i}`, n]))
  const q = `query(${names.map((_, i) => `$s${i}: String`).join(', ')}) {
${names.map((_, i) => `  r${i}: Page(perPage: 8) { characters(search: $s${i}) { id name { full alternative } image { large } media(perPage: 8, sort: POPULARITY_DESC) { nodes { title { romaji english } } } } }`).join('\n')}
}`
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query: q, variables: vars }) })
    if (res.status === 429) {
      const wait = Number(res.headers.get('retry-after') ?? 60)
      console.log(`  rate limited, waiting ${wait}s`)
      await sleep((wait + 1) * 1000)
      continue
    }
    const json = await res.json() as { data?: Record<string, { characters: Candidate[] }>; errors?: unknown }
    if (!res.ok || !json.data) throw new Error(`AniList ${res.status}: ${JSON.stringify(json.errors)}`)
    // AniList charges one point per search in the batch: wait for the window to reset before running dry.
    if (Number(res.headers.get('x-ratelimit-remaining') ?? 30) < names.length) {
      const reset = Number(res.headers.get('x-ratelimit-reset') ?? 0) * 1000
      await sleep(Math.min(65_000, Math.max(5_000, reset ? reset - Date.now() + 1_000 : 61_000)))
    }
    return names.map((_, i) => json.data![`r${i}`]?.characters ?? [])
  }
  throw new Error('AniList kept rate-limiting; try again later')
}

type Flag = { c: Character; reason: string; suggestion?: Candidate }

async function main() {
  const overrides: Record<string, string | null> = existsSync(OVERRIDES) ? JSON.parse(readFileSync(OVERRIDES, 'utf8')) : {}
  const todo = CHARACTERS.filter((c) => !(c.id in overrides))
  const groupSize = new Map<string, number>()
  for (const c of CHARACTERS) groupSize.set(baseOf(c), (groupSize.get(baseOf(c)) ?? 0) + 1)
  // Roster entries whose search name is shared with another roster entry (e.g. two "Yamato"s, two "King"s).
  const nameCount = new Map<string, number>()
  for (const c of CHARACTERS) if ((groupSize.get(baseOf(c)) ?? 1) === 1) nameCount.set(tokens(searchName(c)), (nameCount.get(tokens(searchName(c))) ?? 0) + 1)

  // One search per person: forms of the same person share the lookup.
  const lookups = [...new Map(todo.map((c) => [searchName(c), c])).keys()]
  const cache: Record<string, Candidate[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {}
  const results = new Map<string, Candidate[]>(Object.entries(cache))
  const fetchAll = async (names: string[], label: string) => {
    const pending = [...new Set(names)].filter((n) => !results.has(n))
    if (!pending.length) return
    console.log(`${label}: ${pending.length} searches (AniList allows ~30/min, about ${Math.ceil(pending.length / 30)} min)`)
    for (let i = 0; i < pending.length; i += BATCH) {
      const chunk = pending.slice(i, i + BATCH)
      const out = await query(chunk)
      chunk.forEach((n, j) => { results.set(n, out[j]); cache[n] = out[j] })
      writeFileSync(CACHE, JSON.stringify(cache))
      console.log(`  ${Math.min(i + BATCH, pending.length)}/${pending.length}`)
    }
  }
  console.log(`${lookups.length} names for ${todo.length} characters (${Object.keys(overrides).length} set by hand).`)
  await fetchAll(lookups, 'Main search')
  // Names whose search found nobody in the right anime get a second pass with spelling variants.
  const animeOf = new Map(todo.map((c) => [searchName(c), c.anime]))
  const missing = lookups.filter((n) => !(results.get(n) ?? []).some((x) => inAnime(x, animeOf.get(n)!)))
  await fetchAll(missing.flatMap(variants), 'Spelling variants')
  const pool = (q: string, anime: string) => {
    const base = (results.get(q) ?? []).filter((x) => inAnime(x, anime))
    if (base.length) return base
    const seen = new Map<number, Candidate>()
    for (const v of variants(q)) for (const x of results.get(v) ?? []) if (inAnime(x, anime)) seen.set(x.id, x)
    return [...seen.values()]
  }

  const resolved: Record<string, string> = {}
  const partial: { c: Character; as: string }[] = []
  const flags: Flag[] = []
  for (const c of todo) {
    const q = searchName(c)
    const inShow = pool(q, c.anime)
    const hasArt = (x: Candidate) => !/\/default\.(jpg|png)$/.test(x.image.large)
    let exact = inShow.filter((x) => sameName(x, q))
    let viaPartial = false
    if (!exact.length) { const within = inShow.filter((x) => nameWithin(x, q)); if (within.length === 1) { exact = within; viaPartial = true } }
    const real = exact.filter(hasArt)
    if ((groupSize.get(baseOf(c)) ?? 1) > 1) {
      flags.push({ c, reason: `Power-up form (“${c.formLabel}”): AniList has one portrait per person, not per form`, suggestion: real[0] ?? inShow[0] })
    } else if (real.length === 1 && (nameCount.get(tokens(q)) ?? 1) > 1) {
      flags.push({ c, reason: `Same name as another roster character (“${q}”); matched within ${c.anime} only`, suggestion: real[0] })
    } else if (real.length === 1) {
      resolved[c.id] = real[0].image.large
      if (viaPartial || tokens(real[0].name.full) !== tokens(q)) partial.push({ c, as: real[0].name.full })
    } else if (real.length > 1) {
      flags.push({ c, reason: `${real.length} AniList characters named “${q}” in ${c.anime}`, suggestion: real[0] })
    } else if (exact.length === 1) {
      flags.push({ c, reason: 'Found, but AniList has no portrait for them', suggestion: exact[0] })
    } else if (inShow.length) {
      flags.push({ c, reason: `No exact name match for “${q}” in ${c.anime}; closest is “${inShow[0].name.full}”`, suggestion: inShow[0] })
    } else {
      flags.push({ c, reason: `Not found under “${q}” in ${c.anime}` })
    }
  }

  writeFileSync(OUT, JSON.stringify(Object.fromEntries(Object.entries(resolved).sort()), null, 1) + '\n')
  if (!existsSync(OVERRIDES)) writeFileSync(OVERRIDES, '{}\n')

  const line = (f: Flag) => {
    const s = f.suggestion
    const sug = s ? `[${s.name.full}](https://anilist.co/character/${s.id}) · \`"${f.c.id}": "${s.image.large}"\`` : '—'
    return `| \`${f.c.id}\` | ${f.c.name}${f.c.formLabel ? ` · ${f.c.formLabel}` : ''} | ${f.c.anime} | ${f.reason} | ${sug} |`
  }
  const total = CHARACTERS.length
  writeFileSync(REPORT, `# Portrait review

Generated by \`npm run portraits\` from AniList. **${Object.keys(resolved).length} of ${total}** characters resolved automatically; **${flags.length}** need review${Object.keys(overrides).length ? `; ${Object.keys(overrides).length} were already set in the overrides file` : ''}.

Flagged characters keep the coloured placeholder until you decide. To accept a suggestion, copy its \`"id": "url"\` pair into
\`src/data/portraits.overrides.json\`. Use \`null\` to keep the placeholder on purpose. The overrides file always wins, and re-running the script skips anything in it.

| id | Character | Anime | Why it's flagged | AniList suggestion |
|---|---|---|---|---|
${flags.map(line).join('\n')}

## Resolved under a different AniList name (no action needed — listed so you can glance at them)

${partial.map((p) => `- \`${p.c.id}\` ${p.c.name} → AniList “${p.as}”`).join('\n')}
`)
  console.log(`(${partial.length} of the resolved matched under a different AniList spelling — listed at the end of the report)`)
  console.log(`Resolved ${Object.keys(resolved).length}/${total} automatically; ${flags.length} flagged → ${REPORT}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
