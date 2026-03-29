import { useContext } from 'react'
import { MenuContext, type MenuContextValue } from '@/context/MenuContext'

export function useMenu(): MenuContextValue {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error('useMenu must be used within MenuProvider')
  return ctx
}
