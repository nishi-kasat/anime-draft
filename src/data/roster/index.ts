// Extra roster rows per anime (design doc "Roster scope & selection criteria"), merged after the base rows in characters.ts.
import type { Row } from './types'
import { rows as naruto } from './naruto'
import { rows as onePiece } from './onepiece'
import { rows as mha } from './mha'
import { rows as dragonBall } from './dragonball'
import { rows as blackClover } from './blackclover'
import { rows as tokyoRevengers } from './tokyorevengers'
import { rows as tokyoGhoul } from './tokyoghoul'
import { rows as jjk } from './jjk'
import { rows as demonSlayer } from './demonslayer'
import { rows as aot } from './aot'
import { rows as hxh } from './hxh'
import { rows as bleach } from './bleach'
import { rows as fma } from './fma'
import { rows as opm } from './opm'
import { rows as csm } from './csm'
import { rows as deathNote } from './deathnote'

import * as b1 from './batch2/batch1'
import * as b2 from './batch2/batch2'
import * as b3 from './batch2/batch3'
import * as b4 from './batch2/batch4'

export type { Row }

export const EXTRA_ROWS: Record<string, Row[]> = {
  Naruto: [...naruto, ...b1.naruto],
  'One Piece': [...onePiece, ...b1.onePiece],
  'My Hero Academia': [...mha, ...b1.mha],
  'Dragon Ball': [...dragonBall, ...b2.dragonBall],
  'Black Clover': [...blackClover, ...b2.blackClover],
  'Tokyo Revengers': [...tokyoRevengers, ...b2.tokyoRevengers],
  'Tokyo Ghoul': [...tokyoGhoul, ...b2.tokyoGhoul],
  'Jujutsu Kaisen': [...jjk, ...b3.jjk],
  'Demon Slayer': [...demonSlayer, ...b3.demonSlayer],
  'Attack on Titan': [...aot, ...b3.aot],
  'Hunter x Hunter': [...hxh, ...b3.hxh],
  Bleach: [...bleach, ...b4.bleach],
  'Fullmetal Alchemist: Brotherhood': [...fma, ...b4.fma],
  'One Punch Man': [...opm, ...b4.opm],
  'Chainsaw Man': [...csm, ...b4.csm],
  'Death Note': [...deathNote, ...b4.deathNote],
  'Solo Leveling': b4.soloLeveling,
  'Spy x Family': b4.spyFamily,
}
