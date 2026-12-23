// Rules text, kept in one place so the Help screen never drifts from the game.
export interface HelpPanel {
  title: string
  paragraphs: string[]
  steps?: string[]
}

export const HELP_PANELS: HelpPanel[] = [
  {
    title: 'How a match works',
    paragraphs: ['Two players draft characters into role slots, then the finished teams clash role by role.'],
    steps: [
      'Setup: choose the mode, the anime in the pool, and the 5–14 roles in play.',
      'Draft: take turns picking one character from a random palette and slotting them into an open role.',
      'Clash: once every role is filled on both sides, the roles are revealed one at a time.',
      'Result: whoever won more roles wins the match.',
    ],
  },
  {
    title: 'Palettes and passes',
    paragraphs: [
      'On your turn you see a palette: a few random unclaimed characters. Keep one and assign them to any open role, or pass to redraw a fresh palette. Passing spends one of your limited passes, and you can pass several times in the same turn.',
      'Role values stay hidden for the whole draft — no numbers and no suggested roles. You slot each character on what you know about them, and the values are revealed in the clash. You can study them in the Codex between matches.',
      'Picks strictly alternate — P1, P2, P1, P2… — one pick each, for the whole draft. Passing doesn’t end your turn: you get a fresh palette and keep choosing until you pick.',
      'A small palette with few passes is harder and more luck-driven; a large palette with generous passes rewards planning. Zero passes is the hardest setting. When the pool left is no bigger than the palette, you see everyone remaining and cannot pass.',
    ],
  },
  {
    title: 'How is a match won?',
    paragraphs: [
      'Each role goes to the character with the higher value for that role. Equal values are a tie, and nobody scores.',
      'More roles won wins the match. If roles won are equal, each team’s whole roster is summed across every role in play, and the higher total wins. If that is equal too, the match is a draw.',
      'There is no randomness in the clash: the same two teams always produce the same result.',
    ],
  },
]
