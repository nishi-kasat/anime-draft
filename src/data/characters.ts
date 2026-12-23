import { ROLE_KEYS, type RoleKey } from './categories'
import { EXTRA_ROWS, type Row } from './roster'
import PORTRAITS from './portraits.json'
import PORTRAIT_OVERRIDES from './portraits.overrides.json'

export type RoleValues = Record<RoleKey, number>

/** One draftable FORM. Schema per the design doc's data-model section. */
export interface Character {
  id: string
  name: string
  formLabel?: string
  baseCharacterId?: string
  anime: string
  era?: string
  imageUrl: string // AniList portrait saved by scripts/fetch-portraits.ts; empty → generated placeholder
  accentColor: string
  bio: string
  values: RoleValues
}

export interface Anime {
  name: string
  accentColor: string
}

export const ANIME: Anime[] = [
  { name: 'Naruto', accentColor: '#f07c1a' },
  { name: 'One Piece', accentColor: '#d7263d' },
  { name: 'My Hero Academia', accentColor: '#1f9e89' },
  { name: 'Dragon Ball', accentColor: '#e8a100' },
  { name: 'Black Clover', accentColor: '#5f7524' },
  { name: 'Tokyo Revengers', accentColor: '#c2257a' },
  { name: 'Tokyo Ghoul', accentColor: '#7d2433' },
  { name: 'Jujutsu Kaisen', accentColor: '#3b5bdb' },
  { name: 'Demon Slayer', accentColor: '#2f8f46' },
  { name: 'Attack on Titan', accentColor: '#8a6a43' },
  { name: 'Bleach', accentColor: '#0f4c5c' },
  { name: 'Hunter x Hunter', accentColor: '#0e8fb0' },
  { name: 'Fullmetal Alchemist: Brotherhood', accentColor: '#a3411c' },
  { name: 'One Punch Man', accentColor: '#6d28d9' },
  { name: 'Chainsaw Man', accentColor: '#ea580c' },
  { name: 'Death Note', accentColor: '#2f2f35' },
  { name: 'Solo Leveling', accentColor: '#4338ca' },
  { name: 'Spy x Family', accentColor: '#a16207' },
]

const ACCENT = Object.fromEntries(ANIME.map((a) => [a.name, a.accentColor]))

// Compact authoring rows. Stat order: Cpt VC Str Tnk Med Gde Sct Sup Sab Brk Spc Vet Rok Enf
// [id, name, formLabel, baseCharacterId, bio, stats]

const ROWS: Record<string, Row[]> = {
  Naruto: [
    ['naruto-uzumaki-genin', 'Naruto Uzumaki', 'Genin', 'naruto-uzumaki', 'A loud, stubborn orphan ninja set on being acknowledged by his whole village. As a genin he wins on grit, shadow clones and sheer refusal to quit rather than technique.', '40 30 35 30 10 20 45 30 10 50 30 10 95 25'],
    ['naruto-uzumaki-sage', 'Naruto Uzumaki', 'Sage Mode', 'naruto-uzumaki', 'After training with the toads, Naruto learns to draw in natural energy, gaining sensing, toughness and hard-hitting sage techniques.', '75 55 80 55 15 40 55 40 15 70 75 45 55 45'],
    ['naruto-uzumaki-kcm', 'Naruto Uzumaki', 'Kurama Chakra Mode', 'naruto-uzumaki', 'Having made peace with the fox sealed inside him, Naruto channels its chakra into a blazing cloak that can be shared with allies on the battlefield.', '80 60 85 60 15 45 60 45 15 88 80 50 40 55'],
    ['naruto-uzumaki-spsm', 'Naruto Uzumaki', 'Six Paths Sage Mode', 'naruto-uzumaki', 'Granted power by the sage of legend at the height of the war, Naruto gains flight, truth-seeking orbs and the strength to face gods.', '92 65 92 70 20 55 65 55 15 85 92 65 25 60'],
    ['naruto-uzumaki-baryon', 'Naruto Uzumaki', 'Baryon Mode', 'naruto-uzumaki', 'As Hokage, Naruto fuses his and Kurama’s chakra in a last-resort mode that burns their life force for overwhelming, short-lived power.', '95 60 98 50 10 50 70 40 10 97 98 75 10 65'],
    ['sasuke-uchiha', 'Sasuke Uchiha', '', '', 'The last of his clan, a cool-headed prodigy whose quest for revenge and later redemption makes him Naruto’s rival and closest equal.', '80 95 90 45 10 50 70 40 60 75 90 75 50 55'],
    ['sakura-haruno', 'Sakura Haruno', '', '', 'A sharp student who becomes an elite medical ninja, pairing precise healing with chakra-powered punches that split the ground.', '55 60 55 50 95 45 40 70 20 40 60 55 45 60'],
    ['kakashi-hatake', 'Kakashi Hatake', '', '', 'Team 7’s laid-back sensei, a veteran known for copying a thousand techniques and for calm, clever leadership under fire.', '85 75 70 55 30 95 65 60 55 35 80 95 10 50'],
    ['itachi-uchiha', 'Itachi Uchiha', '', '', 'A quiet genius who carried a terrible secret for his village, feared for illusions that end fights before they begin.', '75 80 85 40 15 75 70 45 95 30 95 85 20 45'],
    ['gaara', 'Gaara', '', '', 'Once a feared weapon of his village, he becomes its leader; his ever-present sand forms an almost unbreakable shield.', '78 70 70 92 10 55 50 60 35 60 85 65 40 55'],
    ['jiraiya', 'Jiraiya', '', '', 'A legendary sannin, spymaster and Naruto’s mentor, as wise and capable in the field as he is shameless out of it.', '75 70 75 60 15 92 70 60 70 50 80 92 10 60'],
    ['tsunade', 'Tsunade', '', '', 'The world’s finest medical ninja and fifth Hokage, who can heal near-fatal wounds and flatten a battlefield with one punch.', '80 65 75 75 96 70 40 60 15 55 75 88 10 90'],
    ['shikamaru-nara', 'Shikamaru Nara', '', '', 'A lazy-seeming genius who outthinks opponents many moves ahead and pins them in place with shadow techniques.', '55 70 35 30 15 94 40 75 80 15 80 55 55 20'],
    ['madara-uchiha', 'Madara Uchiha', '', '', 'A founder of the Leaf and its greatest enemy, an ancient warrior whose battlefield power reshaped the ninja world.', '85 75 94 80 10 60 60 35 60 90 92 92 5 80'],
  ],
  'One Piece': [
    ['monkey-d-luffy', 'Monkey D. Luffy', '', '', 'A rubber-bodied pirate captain who wants to be King of the Pirates, fiercely loyal and impossible to keep down.', '98 60 90 70 10 50 55 45 15 85 90 60 70 70'],
    ['roronoa-zoro', 'Roronoa Zoro', '', '', 'Luffy’s first mate, a three-sword fighter chasing the title of world’s greatest swordsman with brutal single-minded focus.', '70 95 92 65 10 55 45 40 20 60 80 70 40 75'],
    ['nami', 'Nami', '', '', 'The crew’s navigator, who reads the sea and sky like a map and turns weather itself into a weapon.', '50 55 35 30 25 70 85 75 65 15 55 55 45 20'],
    ['tony-tony-chopper', 'Tony Tony Chopper', '', '', 'A reindeer who ate a human-human fruit and became a brilliant ship’s doctor, able to shift between several combat shapes.', '40 45 35 40 98 40 35 65 25 55 70 45 55 35'],
    ['nico-robin', 'Nico Robin', '', '', 'An archaeologist who can sprout limbs on any surface, the calm scholar keeping history’s forbidden secrets.', '60 65 55 35 20 80 60 60 85 20 75 80 15 30'],
    ['sanji', 'Sanji', '', '', 'The crew’s chef and a kick-only fighter whose flaming legs are as quick as his chivalry is excessive.', '60 88 88 65 15 45 75 55 30 60 70 70 40 70'],
    ['usopp', 'Usopp', '', '', 'A cowardly sniper and teller of tall tales whose trick shots and inventions win fights he never should.', '35 40 30 25 20 55 60 80 82 20 65 40 75 15'],
    ['franky', 'Franky', '', '', 'A cyborg shipwright who built the crew’s ship and rebuilt himself into a walking arsenal.', '50 55 60 85 15 50 30 80 20 45 70 55 25 80'],
    ['whitebeard', 'Edward “Whitebeard” Newgate', '', '', 'The strongest man of his age, a towering captain who could shatter the air itself and treated his crew as sons.', '94 50 92 90 10 75 25 40 10 70 90 94 5 95'],
    ['trafalgar-law', 'Trafalgar Law', '', '', 'A surgeon pirate whose spherical “room” lets him cut, swap and rearrange anything inside it.', '82 78 75 45 70 80 55 65 70 40 94 70 30 35'],
  ],
  'My Hero Academia': [
    ['izuku-midoriya', 'Izuku Midoriya', '', '', 'Born without powers, he inherits the symbol of peace’s quirk and learns to master it one broken bone at a time.', '80 65 75 55 15 60 60 55 15 50 85 40 90 45'],
    ['katsuki-bakugo', 'Katsuki Bakugo', '', '', 'An explosive, fiercely competitive hero student whose sweat ignites into blasts as strong as his temper.', '75 90 95 50 5 35 55 30 15 80 70 45 75 65'],
    ['shoto-todoroki', 'Shoto Todoroki', '', '', 'Son of a top hero, he wields both ice and fire and learns to accept the half of himself he once rejected.', '78 82 90 65 10 50 50 40 15 45 88 45 70 55'],
    ['ochaco-uraraka', 'Ochaco Uraraka', '', '', 'A cheerful student who can make anything she touches weightless, turning debris and foes into floating hazards.', '55 50 45 35 15 45 60 85 25 20 60 40 80 25'],
    ['all-might', 'All Might', '', '', 'The towering symbol of peace whose smile and overwhelming strength reassured an entire society.', '97 50 95 85 10 90 55 45 10 40 85 98 5 90'],
    ['shota-aizawa', 'Shota Aizawa', '', '', 'A tired, practical teacher whose glare cancels other people’s quirks for as long as he keeps his eyes open.', '55 70 50 40 10 82 70 75 80 20 92 85 10 40'],
    ['endeavor', 'Endeavor', '', '', 'The flame hero who long lived in second place, a ferocious fighter wrestling with his failures as a father.', '85 75 92 75 5 50 50 35 10 80 75 85 10 85'],
    ['hawks', 'Hawks', '', '', 'A young top hero with crimson wings whose feathers act as a hundred tiny blades and lookouts at once.', '65 78 65 35 15 65 94 75 82 20 80 70 40 30'],
    ['tomura-shigaraki', 'Tomura Shigaraki', '', '', 'The leader of the villains, whose touch crumbles anything to dust and whose grudge grows with every fight.', '80 60 85 70 5 55 45 30 75 92 93 50 30 60'],
    ['recovery-girl', 'Recovery Girl', '', '', 'The academy’s elderly nurse, who heals wounds with a kiss at the cost of the patient’s stamina.', '30 20 5 10 92 75 10 70 10 5 70 85 5 5'],
  ],
  'Dragon Ball': [
    ['goku-base', 'Son Goku', 'Base', 'son-goku', 'A cheerful alien-born martial artist who lives for the next strong opponent and grew up defending Earth.', '85 70 88 75 10 50 80 45 15 80 80 85 30 75'],
    ['goku-ssj', 'Son Goku', 'Super Saiyan', 'son-goku', 'Driven by rage on a dying planet, Goku first turns golden and becomes the warrior of legend.', '90 70 93 78 10 50 82 45 15 88 82 80 35 82'],
    ['goku-ui', 'Son Goku', 'Ultra Instinct', 'son-goku', 'A silver-eyed state where Goku’s body dodges and strikes on its own, beyond conscious thought.', '94 60 95 85 10 55 92 45 15 80 94 90 10 80'],
    ['vegeta', 'Vegeta', '', '', 'The proud Saiyan prince, Goku’s eternal rival, whose pride is both his fuel and his weakness.', '80 94 92 78 5 45 75 30 35 94 80 85 25 85'],
    ['son-gohan', 'Son Gohan', '', '', 'Goku’s gentle scholarly son, whose hidden power erupts most fiercely when the people he loves are threatened.', '72 78 88 60 15 55 65 55 15 94 80 50 85 60'],
    ['piccolo', 'Piccolo', '', '', 'A former demon king turned stern mentor, as dependable with strategy as with a well-aimed energy beam.', '68 80 75 75 20 90 65 70 40 50 75 88 10 70'],
    ['krillin', 'Krillin', '', '', 'Goku’s best friend and the strongest human fighter, brave and resourceful far beyond his size.', '50 55 55 45 25 55 70 70 40 30 65 82 60 40'],
    ['bulma', 'Bulma', '', '', 'A genius inventor and heiress whose gadgets, ships and radars set every adventure in motion.', '40 30 5 10 45 88 20 92 40 5 70 55 20 5'],
    ['frieza', 'Frieza', '', '', 'A galactic tyrant of cold cruelty and immense power who destroyed the Saiyan home world.', '88 60 90 70 5 60 70 30 85 75 85 80 10 70'],
    ['master-roshi', 'Master Roshi', '', '', 'An ancient hermit master who trained generations of fighters and still surprises when he gets serious.', '65 60 60 60 20 92 50 55 55 50 75 94 5 55'],
    ['dende', 'Dende', '', '', 'A young Namekian healer, later the guardian of Earth, able to restore fighters from the brink.', '30 25 5 15 94 40 30 75 10 5 55 30 70 5'],
  ],
  'Black Clover': [
    ['asta-base', 'Asta', 'Base', 'asta', 'A boy born with no magic in a world built on it, who swings anti-magic swords and never stops shouting about becoming Wizard King.', '78 65 82 72 10 40 70 50 15 82 92 45 93 75'],
    ['asta-devil-union', 'Asta', 'Devil Union', 'asta', 'Fully in step with the devil in his grimoire, Asta becomes a black-winged, anti-magic storm.', '88 65 92 75 10 40 80 50 15 90 93 55 60 80'],
    ['yuno', 'Yuno', '', '', 'Asta’s rival and fellow orphan, a gifted wind mage chosen by a four-leaf grimoire and a spirit of the wind.', '75 90 88 50 10 50 85 50 30 70 85 45 80 45'],
    ['noelle-silva', 'Noelle Silva', '', '', 'A royal water mage who struggled to control her vast power before shaping it into armor and spears.', '65 70 80 80 25 40 45 65 10 70 70 40 75 50'],
    ['yami-sukehiro', 'Yami Sukehiro', '', '', 'The gruff captain of a squad of misfits, who cuts through dimensions with dark magic and pushes his people past their limits.', '90 70 90 70 10 70 60 45 40 85 85 85 10 82'],
    ['julius-novachrono', 'Julius Novachrono', '', '', 'The Wizard King, a magic-obsessed enthusiast whose control over time makes him nearly untouchable.', '94 60 80 60 20 85 70 65 60 40 94 92 5 45'],
    ['mimosa-vermillion', 'Mimosa Vermillion', '', '', 'A kind royal plant mage whose flowers heal allies and guide the way through mazes.', '40 40 20 30 90 45 45 80 15 10 60 35 70 15'],
    ['luck-voltia', 'Luck Voltia', '', '', 'A smiling, battle-hungry lightning mage who is fast, reckless and happiest mid-fight.', '50 55 82 35 5 25 90 35 45 90 60 45 55 35'],
    ['finral-roulacase', 'Finral Roulacase', '', '', 'A spatial mage who would rather flirt than fight, but whose portals move the whole squad anywhere in an instant.', '30 30 10 20 15 50 82 88 70 5 75 50 45 10'],
    ['mereoleona-vermillion', 'Mereoleona Vermillion', '', '', 'A wild, fearsome fire mage who trains by surviving volcanoes and treats every battle as a hunt.', '82 78 90 78 10 60 70 35 15 92 70 82 15 92'],
  ],
  'Tokyo Revengers': [
    ['takemichi-hanagaki', 'Takemichi Hanagaki', '', '', 'A down-on-his-luck young man who leaps back to his school days to change a violent future, armed only with stubbornness.', '55 35 25 60 15 35 30 50 10 70 85 20 94 25'],
    ['mikey-base', 'Manjiro Sano', 'Mikey', 'manjiro-sano', 'The charismatic, carefree founder of the Tokyo Manji Gang, whose kicks end fights in a single blow.', '93 65 93 70 5 55 75 35 20 90 80 70 40 85'],
    ['mikey-dark', 'Manjiro Sano', 'Dark Impulses', 'manjiro-sano', 'When grief swallows him, Mikey gives in to a dark impulse that makes him colder, crueler and even more dangerous.', '88 50 94 75 5 25 75 20 40 95 82 60 30 92'],
    ['ken-ryuguji', 'Ken “Draken” Ryuguji', '', '', 'The gang’s towering vice-president and Mikey’s anchor, a steady, honorable fighter who keeps everyone in line.', '75 96 85 80 15 65 55 60 10 60 55 75 40 92'],
    ['keisuke-baji', 'Keisuke Baji', '', '', 'A hot-blooded founding member who would follow his friends into anything, fists first.', '60 82 85 65 5 40 65 40 25 82 50 60 45 75'],
    ['chifuyu-matsuno', 'Chifuyu Matsuno', '', '', 'Baji’s loyal right hand and one of Takemichi’s steadiest allies in changing the future.', '50 75 55 60 20 55 50 82 15 50 40 45 75 45'],
    ['takashi-mitsuya', 'Takashi Mitsuya', '', '', 'A calm division captain who designs the gang’s uniforms and looks after everyone like an older brother.', '65 78 68 55 30 70 50 80 30 40 55 65 45 55'],
    ['tetta-kisaki', 'Tetta Kisaki', '', '', 'A cold schemer who climbs the gang ranks through manipulation, steering events from the shadows.', '45 60 15 20 10 90 35 55 92 10 75 55 20 10'],
    ['shuji-hanma', 'Shuji Hanma', '', '', 'A tall, bored brawler who lives for chaos and serves as the muscle behind darker plans.', '60 82 85 65 5 30 60 30 70 80 55 60 30 82'],
    ['kazutora-hanemiya', 'Kazutora Hanemiya', '', '', 'A troubled founding member whose unstable loyalty and wild fighting make him unpredictable.', '45 55 75 50 5 25 60 30 55 88 45 40 40 65'],
  ],
  'Tokyo Ghoul': [
    ['kaneki-early', 'Ken Kaneki', 'One-Eyed Ghoul', 'ken-kaneki', 'A shy, bookish student turned half-ghoul after a fateful date, trying to survive in a world he never knew existed.', '45 40 60 65 20 35 50 40 25 70 65 15 90 50'],
    ['kaneki-centipede', 'Ken Kaneki', 'White-Haired', 'ken-kaneki', 'Remade by torture, Kaneki returns with white hair and a hard resolve, fighting with a fearsome centipede kagune.', '72 65 88 85 10 45 75 45 30 92 85 55 55 70'],
    ['touka-kirishima', 'Touka Kirishima', '', '', 'A sharp-tongued ghoul waitress with a fast, winged kagune who protects her friends fiercely.', '55 70 75 45 15 40 85 50 50 60 60 55 60 45'],
    ['kisho-arima', 'Kisho Arima', '', '', 'The undefeated ghoul investigator, calm and nearly untouchable, regarded as death itself by ghouls.', '92 70 93 60 10 75 85 40 40 30 94 94 10 60'],
    ['koutarou-amon', 'Koutarou Amon', '', '', 'A dedicated, physically imposing investigator whose sense of justice is tested by what he learns.', '65 75 75 80 15 55 55 55 10 70 50 60 60 82'],
    ['yoshimura', 'Yoshimura', '', '', 'The gentle owner of a coffee shop that shelters peaceful ghouls, hiding a formidable past.', '82 60 70 70 35 90 50 70 45 40 75 92 5 60'],
    ['juuzou-suzuya', 'Juuzou Suzuya', '', '', 'An erratic, playful investigator with a terrifying knife arsenal and no sense of fear.', '50 55 85 40 5 20 85 30 65 88 70 45 80 40'],
    ['shuu-tsukiyama', 'Shuu Tsukiyama', '', '', 'A flamboyant, wealthy gourmet ghoul whose obsession with flavor shapes every move.', '50 65 78 55 15 40 70 60 55 70 60 55 30 50'],
    ['hideyoshi-nagachika', 'Hideyoshi “Hide” Nagachika', '', '', 'Kaneki’s ever-cheerful best friend, far more perceptive and well-informed than he lets on.', '25 30 5 15 30 80 70 82 75 5 45 40 70 5'],
    ['rize-kamishiro', 'Rize Kamishiro', '', '', 'A gluttonous ghoul whose reckless hunting sets off the entire story.', '55 50 80 60 5 20 65 15 75 92 60 50 20 60'],
  ],
  'Jujutsu Kaisen': [
    ['yuji-itadori', 'Yuji Itadori', '', '', 'A kind high schooler with absurd strength who swallows a cursed finger and becomes host to the king of curses.', '70 72 88 85 10 40 75 50 15 80 75 45 92 88'],
    ['megumi-fushiguro', 'Megumi Fushiguro', '', '', 'A reserved sorcerer who summons shikigami from shadows, each a tool for a different problem.', '65 78 70 50 10 70 65 70 55 60 88 50 75 35'],
    ['nobara-kugisaki', 'Nobara Kugisaki', '', '', 'A confident, fearless sorcerer who strikes curses through voodoo-style nails and a hammer.', '50 60 70 45 10 40 55 60 40 55 82 40 80 40'],
    ['satoru-gojo', 'Satoru Gojo', '', '', 'The strongest sorcerer alive, a carefree teacher whose infinity keeps every attack a hair’s width away.', '96 60 94 75 30 80 85 40 30 40 99 92 5 70'],
    ['ryomen-sukuna', 'Ryomen Sukuna', '', '', 'The ancient king of curses, an arrogant force of pure destruction sharing a body he wants for himself.', '92 60 97 82 25 45 75 20 75 85 94 94 5 85'],
    ['kento-nanami', 'Kento Nanami', '', '', 'A former office worker turned sorcerer, precise and dependable, who treats overtime as a power-up.', '72 82 80 70 10 78 55 60 15 55 75 92 10 70'],
    ['maki-zenin', 'Maki Zenin', '', '', 'A sorcerer with almost no cursed energy who makes up for it with weapons mastery and superhuman physique.', '60 75 88 70 5 40 82 45 40 82 65 60 65 85'],
    ['yuta-okkotsu', 'Yuta Okkotsu', '', '', 'A gentle special-grade sorcerer with vast cursed energy, able to copy techniques and heal with reversed energy.', '85 70 90 72 80 45 65 60 30 88 92 50 85 60'],
    ['shoko-ieiri', 'Shoko Ieiri', '', '', 'The school’s doctor and one of the few who can heal others with reversed cursed energy.', '30 35 5 15 95 60 15 75 10 5 70 70 20 5'],
    ['toji-fushiguro', 'Toji Fushiguro', '', '', 'A cursed-energy-free assassin whose body and cursed tools make him a sorcerer’s nightmare.', '70 75 94 80 5 50 93 30 92 75 82 82 10 85'],
  ],
  'Demon Slayer': [
    ['tanjiro-kamado', 'Tanjiro Kamado', '', '', 'A kind charcoal seller who becomes a demon slayer to turn his sister back into a human, guided by his keen sense of smell.', '72 70 78 70 25 55 70 65 15 72 75 40 94 55'],
    ['nezuko-kamado', 'Nezuko Kamado', '', '', 'Tanjiro’s sister, turned into a demon yet still protecting humans, with explosive blood and rapid regeneration.', '50 60 72 82 40 20 70 65 35 92 75 20 80 60'],
    ['zenitsu-agatsuma', 'Zenitsu Agatsuma', '', '', 'A cowardly swordsman who masters a single lightning-fast technique and shines brightest when he passes out.', '40 55 85 35 10 20 92 40 40 85 88 30 85 25'],
    ['inosuke-hashibira', 'Inosuke Hashibira', '', '', 'A boar-masked wild child raised in the mountains, fighting with two jagged swords and endless bravado.', '55 60 80 70 10 15 82 30 30 86 65 30 80 70'],
    ['kyojuro-rengoku', 'Kyojuro Rengoku', '', '', 'The flame pillar, a blazing, warm-hearted swordsman whose resolve inspires everyone around him.', '88 85 88 75 15 80 70 60 10 75 75 85 15 80'],
    ['giyu-tomioka', 'Giyu Tomioka', '', '', 'The quiet water pillar, a skilled and reserved swordsman who first spared Tanjiro and Nezuko.', '80 88 85 65 10 60 72 50 25 55 80 82 20 55'],
    ['shinobu-kocho', 'Shinobu Kocho', '', '', 'The insect pillar, a smiling physician who cannot behead demons and kills them with poison instead.', '55 70 50 30 85 75 85 60 82 30 85 70 25 15'],
    ['tengen-uzui', 'Tengen Uzui', '', '', 'The flashy sound pillar, a former shinobi with twin cleavers and an eye for showmanship.', '78 80 85 72 10 70 85 60 75 60 75 80 15 75'],
    ['muzan-kibutsuji', 'Muzan Kibutsuji', '', '', 'The first demon, a centuries-old mastermind who created the others and fears only death.', '85 50 90 94 30 70 80 15 80 70 85 80 5 75'],
    ['sakonji-urokodaki', 'Sakonji Urokodaki', '', '', 'A masked former water pillar who trains new slayers with strict, caring discipline.', '55 50 50 50 30 92 55 60 40 15 60 85 5 35'],
  ],
  'Attack on Titan': [
    ['eren-yeager', 'Eren Yeager', '', '', 'A furious young soldier who can become a titan and is willing to go to any length for freedom.', '70 65 78 70 10 40 55 40 40 92 88 55 82 75'],
    ['mikasa-ackerman', 'Mikasa Ackerman', '', '', 'Eren’s adoptive sister, a prodigy soldier of unmatched skill with blades and gear.', '60 92 92 70 10 40 88 55 20 70 60 60 60 82'],
    ['armin-arlert', 'Armin Arlert', '', '', 'A timid but brilliant strategist whose plans turn hopeless battles around.', '60 65 30 20 20 92 45 75 82 15 80 50 80 15'],
    ['levi-ackerman', 'Levi Ackerman', '', '', 'Humanity’s strongest soldier, a blunt, tidy squad leader who moves through titans like a blade through paper.', '82 90 94 60 15 75 94 50 45 70 70 92 10 70'],
    ['erwin-smith', 'Erwin Smith', '', '', 'The Survey Corps commander, a visionary who gambles everything to uncover the truth of the walls.', '90 70 45 40 10 94 45 70 70 20 70 90 10 30'],
    ['hange-zoe', 'Hange Zoë', '', '', 'An eccentric researcher and squad leader whose curiosity about titans drives humanity’s breakthroughs.', '60 82 45 35 30 85 50 88 40 40 75 70 20 30'],
    ['reiner-braun', 'Reiner Braun', '', '', 'A dependable comrade hiding a double life, who can harden into a heavily armored titan.', '65 75 70 93 10 45 35 50 80 60 75 70 35 85'],
    ['annie-leonhart', 'Annie Leonhart', '', '', 'A cool, solitary soldier and skilled martial artist who conceals a titan of her own.', '50 65 75 75 10 40 60 30 85 55 80 55 45 70'],
    ['zeke-yeager', 'Zeke Yeager', '', '', 'Eren’s older half-brother, a calculating leader whose titan hurls rocks with lethal accuracy.', '75 70 80 70 10 75 30 35 75 30 92 70 15 75'],
    ['historia-reiss', 'Historia Reiss', '', '', 'A soldier who stops pretending to be someone else and claims her place as the walls’ true queen.', '82 45 20 25 40 60 35 80 50 10 55 35 80 15'],
  ],
  Bleach: [
    ['ichigo-bankai', 'Ichigo Kurosaki', 'Bankai', 'ichigo-kurosaki', 'A teenager who can see ghosts and takes on a Soul Reaper’s duties; his released blade makes him blindingly fast and hits as hard as his resolve.', '85 70 90 72 10 40 85 45 15 85 82 55 85 70'],
    ['ichigo-hollow', 'Ichigo Kurosaki', 'Hollowfied', 'ichigo-kurosaki', 'When Ichigo lets the hollow inside him take over, he turns masked and feral, overwhelming foes at the cost of control.', '80 60 94 80 5 25 85 30 15 94 85 50 70 80'],
    ['rukia-kuchiki', 'Rukia Kuchiki', '', '', 'The Soul Reaper who first gave Ichigo his powers, a composed swordswoman whose ice blade freezes everything it touches.', '65 80 75 50 25 55 60 70 30 35 82 65 55 35'],
    ['byakuya-kuchiki', 'Byakuya Kuchiki', '', '', 'A proud noble captain whose sword scatters into a storm of a thousand cherry-blossom blades.', '85 88 88 65 5 60 85 40 20 35 88 82 15 55'],
    ['kenpachi-zaraki', 'Kenpachi Zaraki', '', '', 'A battle-crazed captain who fights for the joy of it and handicaps himself just to make fights last longer.', '82 80 94 88 5 15 55 15 5 94 60 88 10 93'],
    ['kisuke-urahara', 'Kisuke Urahara', '', '', 'A laid-back shopkeeper and exiled genius inventor who always seems to have prepared for this exact situation.', '70 60 70 55 55 94 60 88 85 30 92 90 10 40'],
    ['sosuke-aizen', 'Sosuke Aizen', '', '', 'A gentle-seeming captain revealed as a master manipulator whose illusions fooled everyone for a century.', '93 55 90 80 20 90 70 40 96 45 94 90 5 60'],
    ['genryusai-yamamoto', 'Genryusai Yamamoto', '', '', 'The ancient head captain, whose flames are hot enough to turn the battlefield to ash.', '96 50 93 80 5 82 40 35 10 75 92 94 5 85'],
    ['orihime-inoue', 'Orihime Inoue', '', '', 'Ichigo’s kind-hearted classmate whose hairpin spirits can undo injuries as if they never happened.', '35 35 10 55 97 35 25 82 10 15 80 35 70 10'],
    ['retsu-unohana', 'Retsu Unohana', '', '', 'The serene captain of the healing squad, hiding the fact that she was once the most savage swordsman alive.', '75 80 85 75 96 70 55 60 50 80 80 94 5 60'],
  ],
  'Hunter x Hunter': [
    ['gon-base', 'Gon Freecss', 'Base', 'gon-freecss', 'A cheerful country boy who sets out to become a Hunter and find his absent father, with sharp senses and a huge heart.', '60 55 72 65 10 30 80 50 25 70 70 30 96 60'],
    ['gon-adult', 'Gon Freecss', 'Adult Transformation', 'gon-freecss', 'In a moment of grief and fury, Gon forces his body to its future peak, trading everything for overwhelming power.', '75 50 96 85 5 10 75 15 10 98 85 20 40 93'],
    ['killua-zoldyck', 'Killua Zoldyck', '', '', 'Gon’s best friend, an heir of an assassin family whose lightning-fast moves and electric aura outpace almost anyone.', '65 88 85 55 10 55 95 60 88 60 85 65 85 45'],
    ['kurapika', 'Kurapika', '', '', 'The last of his clan, a cool strategist whose chain abilities grow terrifying when his eyes turn scarlet.', '72 78 82 50 15 70 65 60 65 80 92 55 70 45'],
    ['leorio-paradinight', 'Leorio Paradinight', '', '', 'A loud, big-hearted aspiring doctor who joined the Hunter exam to afford medical school.', '50 60 45 60 82 45 45 70 20 35 40 40 70 60'],
    ['hisoka-morow', 'Hisoka Morow', '', '', 'A playful, unsettling magician who lives to fight strong opponents and keeps every card hidden.', '70 65 90 70 5 55 80 30 90 80 90 85 10 60'],
    ['isaac-netero', 'Isaac Netero', '', '', 'The aged chairman of the Hunter Association, a master who spent a lifetime perfecting a single prayer.', '92 60 92 70 10 90 70 45 20 50 94 97 5 75'],
    ['meruem', 'Meruem', '', '', 'The king of the Chimera Ants, born to rule, who learns more from a board game than from any battle.', '93 55 94 92 10 85 85 25 30 70 92 60 60 90'],
    ['chrollo-lucilfer', 'Chrollo Lucilfer', '', '', 'The calm leader of the Phantom Troupe, who steals other people’s abilities and fights with all of them.', '88 60 80 55 15 85 70 60 88 30 93 80 10 45'],
    ['neferpitou', 'Neferpitou', '', '', 'One of the king’s royal guards, a cat-like predator with a reach that stretches across the battlefield and a puppet surgeon.', '70 75 90 70 80 30 92 55 60 85 85 40 50 75'],
  ],
  'Fullmetal Alchemist: Brotherhood': [
    ['edward-elric', 'Edward Elric', '', '', 'A short-tempered prodigy alchemist with an automail arm, searching for a way to restore his brother’s body.', '72 75 82 60 20 60 70 75 45 70 88 55 88 55'],
    ['alphonse-elric', 'Alphonse Elric', '', '', 'Edward’s gentle younger brother, whose soul is bound to a hollow suit of armor that never tires.', '50 70 65 92 20 55 45 80 20 40 70 50 70 75'],
    ['roy-mustang', 'Roy Mustang', '', '', 'An ambitious colonel who ignites the air with a snap of his fingers and plans to reach the top.', '88 72 92 45 15 82 55 55 35 82 88 85 30 50'],
    ['riza-hawkeye', 'Riza Hawkeye', '', '', 'Mustang’s steady lieutenant and a sharpshooter who never misses, guarding his back without fail.', '55 92 75 40 15 70 80 80 60 20 75 82 30 25'],
    ['alex-louis-armstrong', 'Alex Louis Armstrong', '', '', 'A giant, emotional major who punches out alchemy-shaped stone spikes and loves showing off his muscles.', '65 75 85 88 10 50 40 60 5 60 70 75 20 94'],
    ['scar', 'Scar', '', '', 'A vengeful warrior whose arm can break down anything it touches, hunting state alchemists across the country.', '65 70 90 65 25 50 70 40 70 85 88 75 20 75'],
    ['king-bradley', 'King Bradley', 'Wrath', 'king-bradley', 'The country’s leader, whose all-seeing eye lets him read and cut down anyone in a sword fight.', '90 70 93 60 5 75 92 35 50 40 92 94 5 70'],
    ['greed', 'Greed', '', '', 'A self-proclaimed greedy homunculus who wants everything — and covers his body in an almost unbreakable shield.', '75 65 80 95 5 45 65 40 45 70 85 60 40 80'],
    ['izumi-curtis', 'Izumi Curtis', '', '', 'The Elric brothers’ fierce teacher, a housewife and alchemist who is not to be messed with.', '72 65 82 70 10 88 55 60 25 60 78 85 15 82'],
    ['van-hohenheim', 'Van Hohenheim', '', '', 'The brothers’ long-absent father, centuries old, carrying a vast store of power and regret.', '82 55 80 80 30 88 45 70 50 30 92 94 5 55'],
  ],
  'One Punch Man': [
    ['saitama', 'Saitama', '', '', 'A hero for fun who trained until he could end any fight with one punch, and is now bored of it.', '70 50 99 97 5 20 90 20 5 30 85 60 50 97'],
    ['genos', 'Genos', '', '', 'A serious cyborg who became Saitama’s disciple, constantly upgraded and constantly getting wrecked.', '55 85 82 70 10 40 75 55 20 75 75 40 75 60'],
    ['tatsumaki', 'Tatsumaki', '', '', 'A tiny, short-tempered psychic who can tear up a city block with her mind.', '82 60 92 65 10 40 70 60 25 75 93 75 20 70'],
    ['bang', 'Bang', '', '', 'An elderly martial-arts master whose flowing style can shatter rock and who still trains with a clear head.', '78 60 88 70 15 88 75 50 15 40 80 94 5 70'],
    ['king', 'King', '', '', 'Called the strongest man on Earth, he has never actually fought; his fame and pounding heartbeat do the work.', '70 40 5 10 10 45 20 50 92 5 60 50 40 85'],
    ['fubuki', 'Fubuki', '', '', 'A proud psychic who leads her own hero group and is much better at organising people than she admits.', '72 75 70 55 10 60 60 85 40 30 75 55 55 40'],
    ['mumen-rider', 'Mumen Rider', '', '', 'A cyclist hero with no powers who shows up anyway, again and again, because someone has to.', '45 40 15 40 20 35 40 60 10 75 20 35 92 15'],
    ['garou', 'Garou', '', '', 'A martial artist who wants to be the ultimate monster and gets stronger with every beating.', '70 70 92 85 10 35 88 20 50 93 88 55 75 80'],
    ['boros', 'Boros', '', '', 'An alien conqueror who crossed the universe looking for a fight that could finally challenge him.', '90 50 93 88 5 40 75 15 10 92 85 70 10 90'],
    ['speed-o-sound-sonic', 'Speed-o’-Sound Sonic', '', '', 'A ninja for hire, fast enough to leave afterimages, who has made Saitama his sworn rival.', '50 65 80 40 5 25 94 30 82 60 70 60 55 35'],
  ],
  'Chainsaw Man': [
    ['denji', 'Denji', '', '', 'A broke teenager fused with his chainsaw devil dog, who wants simple things and fights like a buzzing storm.', '55 55 82 75 10 15 65 40 30 92 82 30 90 70'],
    ['power', 'Power', '', '', 'A loud, lying blood fiend who shapes her blood into weapons and treats every rule as optional.', '50 70 75 60 20 15 60 55 50 85 72 30 75 75'],
    ['aki-hayakawa', 'Aki Hayakawa', '', '', 'A disciplined devil hunter who trades pieces of his lifespan for contracts to avenge his family.', '65 82 75 55 15 70 60 70 40 55 82 65 60 50'],
    ['makima', 'Makima', '', '', 'A calm, commanding superior at Public Safety whose true goals are as hidden as her power.', '92 70 75 85 5 90 60 30 94 30 96 80 10 80'],
    ['kobeni-higashiyama', 'Kobeni Higashiyama', '', '', 'A terrified devil hunter who desperately wants to quit, yet dodges and strikes with unexpected speed.', '35 45 70 30 10 20 92 40 45 70 55 20 80 15'],
    ['himeno', 'Himeno', '', '', 'Aki’s easygoing mentor, whose invisible ghost devil grabs and holds enemies for her team.', '60 75 55 40 15 70 70 82 75 30 70 70 35 35'],
    ['kishibe', 'Kishibe', '', '', 'A hard-drinking veteran hunter who has survived far longer than anyone in his line of work should.', '75 80 85 70 10 88 75 50 40 55 70 93 5 75'],
    ['reze', 'Reze', '', '', 'A charming café girl hiding an explosive secret, who turns into a walking bomb.', '60 60 88 65 5 35 75 30 88 80 80 55 45 60'],
    ['angel-devil', 'Angel Devil', '', '', 'A lazy devil who drains the lifespan of anyone he touches and would rather not fight at all.', '40 50 55 50 20 35 40 70 40 25 75 50 40 30'],
    ['beam', 'Beam', '', '', 'A shark fiend who adores Denji and swims through walls and floors at high speed.', '30 50 55 50 10 20 85 70 50 60 55 30 55 40'],
  ],
  'Death Note': [
    ['light-yagami', 'Light Yagami', '', '', 'A brilliant student who finds a notebook that kills anyone whose name is written in it, and decides to remake the world.', '85 70 10 15 5 92 40 65 93 10 96 55 75 10'],
    ['l-lawliet', 'L', '', '', 'An eccentric, sweets-loving detective who solves impossible cases from a crouch on his chair.', '70 75 10 20 10 96 75 70 85 10 85 70 55 10'],
    ['near', 'Near', '', '', 'L’s quiet successor, who thinks in puzzles and toys and builds cases with patient precision.', '60 60 5 10 5 92 55 75 80 5 75 40 70 5'],
    ['mello', 'Mello', '', '', 'L’s reckless other successor, who joins the mafia and gambles everything to get ahead of Near.', '65 65 40 30 5 75 55 45 85 70 65 45 60 55'],
    ['misa-amane', 'Misa Amane', '', '', 'A devoted idol with a notebook of her own and eyes that can see anyone’s name at a glance.', '40 45 10 20 10 25 50 60 80 30 88 30 60 15'],
    ['ryuk', 'Ryuk', '', '', 'A bored death god who dropped the notebook to see what would happen and just wants apples.', '30 25 20 90 5 30 70 15 40 10 85 85 5 50'],
    ['soichiro-yagami', 'Soichiro Yagami', '', '', 'Light’s honest father, the police chief leading the investigation without suspecting his own son.', '80 70 30 45 15 75 40 70 10 25 30 85 10 50'],
    ['touta-matsuda', 'Touta Matsuda', '', '', 'The most junior detective on the task force, clumsy and eager, who comes through at the key moment.', '30 45 45 40 10 20 45 60 30 55 25 25 80 35'],
    ['teru-mikami', 'Teru Mikami', '', '', 'A fanatical prosecutor who sees the notebook’s owner as a god and carries out his work with rigid zeal.', '45 60 25 30 5 45 40 75 70 65 70 30 50 35'],
    ['rem', 'Rem', '', '', 'A death god who becomes devoted to protecting Misa, more caring than any of her kind.', '40 55 30 85 10 35 60 55 40 30 80 75 5 45'],
  ],
  'Solo Leveling': [
    ['jinwoo-e-rank', 'Sung Jinwoo', 'E-Rank', 'sung-jinwoo', 'The weakest hunter of all, who survives a deadly dungeon and is chosen by a mysterious system that lets him level up.', '30 25 25 30 10 30 40 30 20 50 50 10 96 20'],
    ['jinwoo-monarch', 'Sung Jinwoo', 'Shadow Monarch', 'sung-jinwoo', 'At his peak, Jinwoo commands an army of shadow soldiers raised from fallen enemies.', '93 65 93 80 15 70 92 90 85 80 94 70 30 85'],
    ['cha-hae-in', 'Cha Hae-In', '', '', 'An S-rank swordswoman, graceful and fast, who leads her guild’s raids from the front.', '70 88 88 55 10 50 85 50 20 50 75 70 50 55'],
    ['go-gunhee', 'Go Gunhee', '', '', 'The elderly chairman of the Hunters Association, a former top hunter and a steady hand in a crisis.', '90 60 85 75 10 82 50 55 15 45 70 92 5 80'],
    ['thomas-andre', 'Thomas Andre', '', '', 'A towering American hunter, nicknamed for his ability to shrug off almost any blow.', '82 70 88 96 5 40 40 35 5 70 70 80 15 94'],
    ['baek-yoonho', 'Baek Yoonho', '', '', 'A guild master who turns beast-like in battle, with sharp instincts for who is truly strong.', '72 78 80 70 10 55 70 50 20 75 65 70 20 80'],
    ['yoo-jinho', 'Yoo Jinho', '', '', 'A rich, loyal young hunter who becomes Jinwoo’s partner and right-hand man in business.', '45 40 20 40 15 35 30 80 20 20 30 20 85 25'],
    ['igris', 'Igris', '', '', 'A knight Jinwoo defeated and raised as his first great shadow soldier, steadfast and skilled.', '55 92 85 75 5 45 70 55 20 60 65 85 10 75'],
    ['beru', 'Beru', '', '', 'An ant king turned shadow soldier, fiercely devoted to Jinwoo and able to heal his allies.', '60 85 90 80 75 30 88 50 40 85 80 60 40 80'],
    ['choi-jong-in', 'Choi Jong-In', '', '', 'A fire-casting S-rank guild master who wipes out monsters with flame magic from a distance.', '70 75 88 45 5 60 50 55 15 60 75 70 20 40'],
  ],
  'Spy x Family': [
    ['loid-forger', 'Loid Forger', '', '', 'A master spy who builds a fake family for a mission and slowly forgets which parts are fake.', '78 80 70 55 30 88 82 75 94 30 85 88 15 55'],
    ['yor-forger', 'Yor Forger', '', '', 'A gentle, awkward office clerk who is secretly an elite assassin, fast and frighteningly strong.', '55 85 94 70 10 20 88 40 85 75 80 75 30 85'],
    ['anya-forger', 'Anya Forger', '', '', 'A little girl who can read minds and keeps her new family’s secrets — mostly — while chasing peanuts.', '30 20 5 10 10 40 40 70 75 5 92 5 85 5'],
    ['bond-forger', 'Bond Forger', '', '', 'A big, fluffy dog who can see glimpses of the future and quietly saves the day.', '25 40 30 60 10 30 70 75 40 20 85 20 75 50'],
    ['franky-franklin', 'Franky Franklin', '', '', 'Loid’s informant, a scruffy gadget-maker who knows everyone’s secrets but never gets the girl.', '30 45 10 15 10 55 50 85 70 5 50 45 40 10'],
    ['damian-desmond', 'Damian Desmond', '', '', 'A proud rich kid at Anya’s school, the son of Loid’s mission target, softer than he acts.', '35 35 10 20 5 30 30 45 30 15 20 10 80 20'],
    ['becky-blackbell', 'Becky Blackbell', '', '', 'Anya’s wealthy, dramatic best friend, always ready with a bodyguard and a romance novel.', '30 30 5 10 5 25 25 65 30 10 20 5 75 10'],
    ['yuri-briar', 'Yuri Briar', '', '', 'Yor’s overprotective younger brother, a secret police officer who suspects Loid of everything.', '50 75 60 55 10 40 55 45 50 80 45 40 55 60'],
    ['fiona-frost', 'Fiona Frost', '', '', 'A cold, skilled spy and Loid’s colleague who is quietly convinced she would be the better wife.', '50 80 75 55 10 55 75 55 85 30 60 65 40 50'],
    ['sylvia-sherwood', 'Sylvia Sherwood', '', '', 'Loid’s handler, a no-nonsense veteran running operations for the spy agency.', '70 60 35 30 10 85 40 75 70 10 50 85 5 40'],
  ],
}

/** Static portrait URLs (no API calls at play time). Hand-set overrides win; null forces the placeholder. */
function portraitFor(id: string): string {
  const o = (PORTRAIT_OVERRIDES as Record<string, string | null>)[id]
  if (o !== undefined) return o ?? ''
  return (PORTRAITS as Record<string, string>)[id] ?? ''
}

function parseValues(s: string, id: string): RoleValues {
  const nums = s.trim().split(/\s+/).map(Number)
  if (nums.length !== ROLE_KEYS.length || nums.some((n) => !Number.isFinite(n) || n < 0 || n > 100)) {
    throw new Error(`Bad stat line for ${id}`)
  }
  return Object.fromEntries(ROLE_KEYS.map((k, i) => [k, nums[i]])) as RoleValues
}

const ALL_ROWS: [string, Row[]][] = ANIME.map((a) => [a.name, [...(ROWS[a.name] ?? []), ...(EXTRA_ROWS[a.name] ?? [])]])

// A label on a person with only one form is a nickname, not a form: fold it into the name.
const baseCount = new Map<string, number>()
for (const [, rows] of ALL_ROWS) for (const r of rows) if (r[3]) baseCount.set(r[3], (baseCount.get(r[3]) ?? 0) + 1)

export const CHARACTERS: Character[] = ALL_ROWS.flatMap(([anime, rows]) =>
  rows.map(([id, rawName, rawLabel, rawBase, bio, stats]) => {
    const alias = !!rawLabel && (baseCount.get(rawBase) ?? 0) < 2
    const name = alias ? `${rawName} (${rawLabel})` : rawName
    const formLabel = alias ? '' : rawLabel
    const base = alias ? '' : rawBase
    return {
    id,
    name,
    ...(formLabel ? { formLabel } : {}),
    ...(base ? { baseCharacterId: base } : {}),
    anime,
    imageUrl: portraitFor(id),
    accentColor: ACCENT[anime],
    bio,
    values: parseValues(stats, id),
    }
  }),
)

export const CHAR_BY_ID: Record<string, Character> = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]))

/** Grouping key: forms share baseCharacterId; single-form characters group by their own id. */
export const baseOf = (c: Character) => c.baseCharacterId ?? c.id

export const displayName = (c: Character) => (c.formLabel ? `${c.name} · ${c.formLabel}` : c.name)
