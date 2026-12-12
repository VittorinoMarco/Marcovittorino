import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { HelmetProvider } from 'react-helmet-async'
import { MenuProvider } from '@/context/MenuContext'
import { SmoothScrollProvider } from '@/context/SmoothScrollContext'
import { Footer } from '@/components/layout/Footer'
import { FullPageMenu } from '@/components/layout/FullPageMenu'
import { Navbar } from '@/components/layout/Navbar'
import { CustomCursor } from '@/components/ui/CustomCursor'
import { Loader } from '@/components/ui/Loader'
import { ScrollProgress } from '@/components/ui/ScrollProgress'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'

const Home = lazy(() => import('@/pages/Home'))
const Portfolio = lazy(() => import('@/pages/Portfolio'))
const Contact = lazy(() => import('@/pages/Contact'))
const ChiSono = lazy(() => import('@/pages/ChiSono'))

function AppRoutes() {
  const location = useLocation()
  const [loaderDone, setLoaderDone] = useState(false)
  const [showLoader, setShowLoader] = useState(true)
  const loaderFinished = useRef(false)
  const { lenis } = useSmoothScroll()

  // a ogni cambio pagina: torna in cima e ricalcola i trigger di scroll
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 900)
    return () => window.clearTimeout(t)
  }, [location.pathname, lenis])

  // i font cambiano le altezze: ricalcola quando sono pronti
  useEffect(() => {
    void document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  const onLoaderDone = useCallback(() => {
    if (loaderFinished.current) return
    loaderFinished.current = true
    setLoaderDone(true)
    setShowLoader(false)
  }, [])

  return (
    <>
      {showLoader ? <Loader onDone={onLoaderDone} /> : null}
      {loaderDone ? <ScrollProgress /> : null}
      {loaderDone ? <CustomCursor /> : null}
      <Navbar />
      <FullPageMenu />
      <Suspense fallback={<div className="min-h-screen bg-bg" aria-hidden />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home loaderDone={loaderDone} />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/chi-sono" element={<ChiSono />} />
            <Route path="/contatti" element={<Contact />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <SmoothScrollProvider>
        <MenuProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </MenuProvider>
      </SmoothScrollProvider>
    </HelmetProvider>
  )
}
