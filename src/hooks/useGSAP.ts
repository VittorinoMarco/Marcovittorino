import gsap from 'gsap'
import { useLayoutEffect, type DependencyList } from 'react'

export function useGSAP(callback: () => void, deps?: DependencyList): void {
  useLayoutEffect(() => {
    const ctx = gsap.context(callback)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps ?? [])
}
