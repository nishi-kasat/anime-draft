// Roster expansion, batch 1: Naruto, One Piece, My Hero Academia.
// Stat order: Cpt VC Str Tnk Med Gde Sct Sup Sab Brk Spc Vet Rok Enf
import type { Row } from '../types'

export const naruto: Row[] = [
  ['kabuto-yakushi', 'Kabuto Yakushi', '', '', 'Orochimaru’s spy and right hand, a gifted medic who grows into a schemer able to raise the dead.', '70 72 60 70 90 80 60 75 90 40 85 70 20 40'],
  ['danzo-shimura', 'Danzo Shimura', '', '', 'The Leaf’s shadowy elder who ran a secret root force and justified every cruelty as protecting the village.', '78 65 65 60 10 85 50 55 92 30 88 85 5 50'],
  ['sai', 'Sai', '', '', 'A former Root agent who paints living ink beasts and slowly learns what feelings are on Team 7.', '50 72 55 40 10 50 82 75 78 15 70 45 60 25'],
  ['yamato', 'Yamato', '', '', 'Kakashi’s stand-in on Team 7, the only wood-release user left after the First Hokage.', '65 80 70 85 15 70 50 85 30 20 85 75 20 60'],
  ['kushina-uzumaki', 'Kushina Uzumaki', '', '', 'Naruto’s fiery mother and the Nine-Tails’ host before him, whose chakra chains could bind it.', '72 75 80 70 15 55 55 70 20 75 88 60 30 70'],
  ['kimimaro', 'Kimimaro', '', '', 'The last of a bone-wielding clan, utterly loyal to Orochimaru even while dying of illness.', '55 75 85 88 5 30 65 30 25 80 80 45 40 75'],
  ['suigetsu-hozuki', 'Suigetsu Hozuki', '', '', 'A cocky Mist swordsman who can turn his body to water, part of Sasuke’s team.', '45 60 72 82 5 25 70 40 55 55 70 35 60 60'],
  ['karin-uzumaki', 'Karin Uzumaki', '', '', 'A sharp sensor on Sasuke’s team whose bite heals anyone who drinks her chakra.', '30 45 15 40 88 45 82 80 40 10 65 35 55 15'],
  ['jugo', 'Jugo', '', '', 'A gentle giant whose curse mark drives him into uncontrollable killing rages.', '45 55 82 75 5 15 45 35 10 92 70 30 50 85'],
  ['shisui-uchiha', 'Shisui Uchiha', '', '', 'Itachi’s closest friend, “Shisui of the Body Flicker”, whose eye could rewrite a person’s will.', '75 82 78 50 10 72 92 60 88 30 93 70 20 40'],
  ['kaguya-otsutsuki', 'Kaguya Otsutsuki', '', '', 'The ancestor of all chakra, who ate the divine fruit and became a goddess the world had to seal.', '92 50 92 88 10 50 70 20 60 75 94 80 5 80'],
  ['konohamaru-sarutobi', 'Konohamaru Sarutobi', '', '', 'The Third Hokage’s grandson, Naruto’s self-declared rival, who grows into Boruto’s teacher.', '50 60 65 50 10 45 60 55 25 60 70 35 88 40'],
  ['iruka-umino', 'Iruka Umino', '', '', 'Naruto’s Academy teacher and the first adult to truly believe in him.', '45 55 40 50 25 85 45 75 20 20 35 65 30 35'],
  ['yahiko', 'Yahiko', '', '', 'The idealistic founder of the original Akatsuki, whose death set Nagato on the path to becoming Pain.', '80 65 55 50 15 70 50 70 20 30 40 45 60 45'],
  ['hagoromo-otsutsuki', 'Hagoromo Otsutsuki', '', '', 'The Sage of Six Paths, founder of ninshu, who split the Ten-Tails and passes his power to Naruto and Sasuke.', '93 55 85 80 60 94 50 80 20 20 94 94 5 60'],
]

export const onePiece: Row[] = [
  ['nefertari-vivi', 'Nefertari Vivi', '', '', 'The princess of Alabasta who sailed with the Straw Hats to save her country from a coup.', '72 60 30 35 25 75 55 82 40 25 50 50 75 20'],
  ['carrot', 'Carrot', '', '', 'A fearless rabbit mink warrior who becomes a beast under the full moon.', '50 70 75 45 10 30 92 50 30 82 70 30 80 45'],
  ['yamato-op', 'Yamato', '', '', 'Kaido’s rebellious child, who calls themself Oden and fights to free Wano.', '80 82 88 80 10 45 70 50 10 75 75 50 75 82'],
  ['marco', 'Marco the Phoenix', '', '', 'Whitebeard’s first division commander, whose blue flames heal him and his allies.', '78 90 80 85 90 70 85 75 15 40 85 85 10 65'],
  ['charlotte-katakuri', 'Charlotte Katakuri', '', '', 'Big Mom’s strongest son, a mochi user who can glimpse the near future.', '88 92 90 80 5 70 70 50 30 60 92 85 10 80'],
  ['enel', 'Enel', '', '', 'The self-proclaimed god of Skypiea, a lightning user who hears everything on his island.', '85 60 90 60 5 30 90 30 50 40 92 55 20 55'],
  ['rob-lucci', 'Rob Lucci', '', '', 'The government’s most ruthless assassin, a leopard-man master of the six powers.', '72 80 88 75 5 45 82 30 85 80 75 75 25 82'],
  ['buggy', 'Buggy', '', '', 'A cowardly clown pirate who keeps failing upward into one of the most powerful positions at sea.', '65 45 35 50 10 40 45 70 80 20 75 45 60 30'],
  ['arlong', 'Arlong', '', '', 'The fish-man tyrant who enslaved Nami’s village for years.', '70 72 80 80 5 40 55 30 30 75 60 55 20 85'],
  ['koby', 'Koby', '', '', 'A timid boy Luffy met on day one, who becomes a rising marine hero in his own right.', '60 65 60 55 15 45 70 55 15 55 70 35 90 45'],
  ['kozuki-oden', 'Kozuki Oden', '', '', 'Wano’s legendary samurai lord, who sailed with both Whitebeard and Roger.', '92 70 93 80 5 60 60 45 10 85 80 85 30 88'],
  ['kinemon', 'Kin’emon', '', '', 'Oden’s loyal retainer, a fox-fire swordsman and master of disguise.', '72 82 78 65 10 70 55 70 50 40 75 75 20 60'],
  ['king-alber', 'King', '', '', 'Kaido’s right hand, a winged lunarian who wears a mask and burns with inner fire.', '70 92 88 92 5 45 80 30 40 75 85 70 10 88'],
  ['queen', 'Queen', '', '', 'Kaido’s flamboyant, plague-weapon-building lieutenant, a cyborg brachiosaurus.', '70 85 80 88 5 55 50 50 70 70 80 65 10 88'],
  ['vegapunk', 'Vegapunk', '', '', 'The world’s greatest scientist, whose inventions power both the government and its secrets.', '60 45 10 20 80 92 30 94 60 5 92 75 5 10'],
  ['magellan', 'Magellan', '', '', 'The chief warden of the great underwater prison, whose poison stops nearly any escape.', '72 80 75 88 10 45 30 40 50 60 92 70 10 75'],
  ['perona', 'Perona', '', '', 'A gothic ghost princess whose phantoms make anyone they pass through hopelessly negative.', '50 55 40 50 15 40 70 65 82 30 88 40 55 20'],
]

export const mha: Row[] = [
  ['mirio-togata', 'Mirio Togata', '', '', 'Lemillion, top of the Big Three, who made a clumsy permeation quirk into near-untouchable fighting.', '70 82 88 75 5 60 85 65 30 60 88 55 75 70'],
  ['tamaki-amajiki', 'Tamaki Amajiki', '', '', 'An anxious Big Three member who takes on traits of whatever he has eaten.', '45 65 82 75 15 40 70 55 50 70 85 45 70 65'],
  ['nejire-hado', 'Nejire Hado', '', '', 'A bubbly Big Three member who fires spiralling shockwaves of energy.', '50 65 82 45 10 40 70 60 20 50 75 45 65 35'],
  ['fat-gum', 'Fat Gum', '', '', 'A cheerful Osaka hero whose fat absorbs any blow, then fires it back.', '72 70 70 92 15 70 30 75 10 40 75 75 10 80'],
  ['eri', 'Eri', '', '', 'A frightened little girl whose quirk can rewind a person’s body to an earlier state.', '30 25 5 15 92 20 10 75 10 60 92 5 90 5'],
  ['sir-nighteye', 'Sir Nighteye', '', '', 'All Might’s former sidekick, who can foresee a person’s future by touching them.', '72 75 50 45 10 88 60 75 70 15 90 80 10 35'],
  ['hitoshi-shinso', 'Hitoshi Shinso', '', '', 'A brainwashing quirk user who fights his way from general studies into the hero course.', '45 55 35 40 5 50 55 70 85 30 88 25 85 25'],
  ['fumikage-tokoyami', 'Fumikage Tokoyami', '', '', 'A brooding student who fights alongside Dark Shadow, a living shadow that grows wild in the dark.', '60 75 82 70 5 50 65 50 50 85 80 45 75 60'],
  ['mina-ashido', 'Mina Ashido', '', '', 'An upbeat acid-quirk student with dance-trained moves.', '50 60 70 50 5 35 75 65 25 55 65 35 80 45'],
  ['kurogiri', 'Kurogiri', '', '', 'The League’s misty bartender, a living warp gate that moves villains anywhere.', '55 82 40 55 10 70 85 92 80 10 88 70 10 30'],
  ['lady-nagant', 'Lady Nagant', '', '', 'A former hero-assassin whose hair-rifle never misses, now questioning who she worked for.', '65 75 85 50 5 55 85 40 85 40 85 80 10 40'],
  ['star-and-stripe', 'Star and Stripe', '', '', 'America’s number-one hero, whose quirk rewrites the rules of anything she touches.', '92 60 90 70 10 75 70 60 10 50 94 85 10 75'],
  ['re-destro', 'Re-Destro', '', '', 'The leader of the Meta Liberation Army, whose stress becomes raw strength.', '82 60 85 80 5 60 40 40 50 92 75 65 10 85'],
  ['gigantomachia', 'Gigantomachia', '', '', 'All For One’s colossal, near-unstoppable bodyguard who tunnels through mountains.', '55 70 92 94 5 10 50 20 5 90 60 70 5 94'],
  ['mei-hatsume', 'Mei Hatsume', '', '', 'A support-course inventor who builds gadgets for anyone who will show them off.', '40 40 25 30 30 60 35 90 40 10 70 30 80 20'],
]
