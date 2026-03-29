import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react'

export type MenuContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}

export const MenuContext = createContext<MenuContextValue | null>(null)

export function MenuProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const toggle = useCallback(() => setOpen((o) => !o), [])

  const value = useMemo(
    () => ({
      open,
      setOpen,
      toggle,
    }),
    [open, toggle]
  )

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}
