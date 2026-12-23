import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { snapshotState, useGame, type GameState } from './store'
import './index.css'
import './theme'

type Hot = { snapshot: (f: () => unknown) => void; ready: (f: (d: unknown) => void) => void; data?: unknown }
const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot

function start(saved: unknown) {
  // When the hosting page reloads for a new version, put the match back where it was.
  const s = saved as Partial<GameState> | undefined
  if (s && s.screen && s.config) useGame.getState().restore({ ...s, revealed: s.screen === 'clash' ? 0 : s.revealed })
  hot?.snapshot(snapshotState)
  createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
}

if (hot?.ready) hot.ready(start)
else start(hot?.data ?? {})
