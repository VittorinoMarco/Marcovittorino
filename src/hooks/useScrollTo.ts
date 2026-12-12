import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

/** Scorre a un'ancora della home (con Lenis se attivo); da altre pagine naviga prima alla home. */
export function useScrollTo() {
  const { lenis } = useSmoothScroll()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  return useCallback(
    (id: string, e?: { preventDefault: () => void }) => {
      e?.preventDefault()
      const go = () => {
        const el = id === 'top' ? document.body : document.getElementById(id)
        if (!el) return
        if (lenis) lenis.scrollTo(id === 'top' ? 0 : el, { offset: -70, duration: 1.6 })
        else el.scrollIntoView({ behavior: 'smooth' })
      }
      if (pathname !== '/') {
        navigate('/')
        window.setTimeout(go, 700)
      } else {
        go()
      }
    },
    [lenis, pathname, navigate]
  )
}
