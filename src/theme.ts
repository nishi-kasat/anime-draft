import { create } from 'zustand'

export type Mode = 'light' | 'dark'
const KEY = 'ada.theme.v1'

function initial(): Mode {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* storage unavailable */ }
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

let fadeTimer: ReturnType<typeof setTimeout> | undefined

/** Sets the mode on <html>. With fade, colours crossfade (~200 ms) — layout, fonts and radii never animate. */
function apply(mode: Mode, fade: boolean) {
  const root = document.documentElement
  if (fade) {
    root.classList.add('theme-fade')
    clearTimeout(fadeTimer)
    fadeTimer = setTimeout(() => root.classList.remove('theme-fade'), 260)
  }
  root.dataset.mode = mode
  root.style.colorScheme = mode
}

interface ThemeState {
  mode: Mode
  toggle: () => void
}

export const useTheme = create<ThemeState>((set, get) => ({
  mode: initial(),
  toggle: () => {
    const mode: Mode = get().mode === 'light' ? 'dark' : 'light'
    try { localStorage.setItem(KEY, mode) } catch { /* ignore */ }
    apply(mode, true)
    set({ mode })
  },
}))

apply(useTheme.getState().mode, false)
