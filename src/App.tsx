import { lazy, Suspense, useCallback, useRef, useState } from 'react'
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

const Home = lazy(() => import('@/pages/Home'))
const Portfolio = lazy(() => import('@/pages/Portfolio'))
const Contact = lazy(() => import('@/pages/Contact'))

function AppRoutes() {
  const location = useLocation()
  const [loaderDone, setLoaderDone] = useState(false)
  const [showLoader, setShowLoader] = useState(true)
  const loaderFinished = useRef(false)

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
