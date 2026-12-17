import { createContext } from 'react'

export type ThemeChoice = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export interface ThemeContextValue {
  /** What the user picked: light, dark or follow the OS. */
  choice: ThemeChoice
  /** What is actually rendered right now. */
  resolved: ResolvedTheme
  setChoice: (choice: ThemeChoice) => void
  toggle: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
