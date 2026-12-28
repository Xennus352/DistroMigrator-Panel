import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router'

import { RoughDefs } from './components/Doodle'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LegalNotice } from './components/Legal'
import { SearchDialog } from './components/SearchDialog'
import { cx } from './lib/cx'
import { useLang } from './lib/i18n'
import { useScrollMotion, useScrollProgress } from './lib/motion'
import { Changelog } from './pages/Changelog'
import { Admin } from './pages/Admin'
import { Compatibility } from './pages/Compatibility'
import { DocPage, DocsIndex } from './pages/Docs'
import { Downloads } from './pages/Downloads'
import { Faq } from './pages/Faq'
import { Forum } from './pages/Forum'
import { Home } from './pages/Home'
import { License } from './pages/License'
import { NotFound } from './pages/NotFound'
import { Privacy } from './pages/Privacy'
import { Styleguide } from './pages/Styleguide'
import { Terms } from './pages/Terms'
import { Walkthrough } from './pages/Walkthrough'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
      }, 110)
      return () => window.clearTimeout(timer)
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

function pageKind(pathname: string) {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/walkthrough')) return 'steps'
  if (pathname.startsWith('/docs')) return 'docs'
  if (pathname === '/faq') return 'faq'
  if (pathname === '/downloads') return 'downloads'
  if (pathname === '/portal') return 'admin'
  if (pathname === '/compatibility') return 'compat'
  if (pathname === '/changelog') return 'changelog'
  if (pathname === '/license' || pathname === '/terms' || pathname === '/privacy') return 'legal'
  return 'style'
}

function Pages() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')
  const previous = useRef(location.pathname)
  const kind = pageKind(location.pathname)
  const { t } = useLang()

  useEffect(() => {
    setDirection(navigationType === 'POP' && previous.current !== location.pathname ? 'back' : 'forward')
    previous.current = location.pathname
  }, [location.pathname, navigationType])

  useScrollMotion(location.pathname)

  const shift = direction === 'back' ? -12 : 12

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        id="main"
        key={location.pathname}
        tabIndex={-1}
        initial={{ opacity: 0, y: shift, scale: 0.994 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -shift * 0.5, scale: 0.996 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className={cx('flex-1 focus:outline-none', `pt-${kind}`, direction === 'back' && 'pt-back')}
        data-direction={direction}
      >
        <Routes location={location}>
          <Route index element={<Home />} />
          <Route path="walkthrough" element={<Walkthrough />} />
          <Route path="tutorial" element={<Navigate to="/walkthrough" replace />} />
          <Route path="docs" element={<DocsIndex />} />
          <Route path="docs/getting-started" element={<Navigate to="/walkthrough" replace />} />
          <Route path="docs/*" element={<DocPage />} />
          <Route path="faq" element={<Faq />} />
          <Route path="forum" element={<Forum />} />
          <Route path="compatibility" element={<Compatibility />} />
          <Route path="downloads" element={<Downloads />} />
          <Route path="portal" element={<Admin />} />
          <Route path="changelog" element={<Changelog />} />
          <Route path="license" element={<License />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="styleguide" element={<Styleguide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <span className="sr-only" aria-live="polite">
          {t('Page loaded', 'စာမျက်နှာ ရောက်ပါပြီ')}
        </span>
      </motion.main>
    </AnimatePresence>
  )
}

function ScrollProgress() {
  useScrollProgress()
  return <div id="scroll-progress" className="scroll-progress" aria-hidden="true" />
}

export function App() {
  const [searchOpen, setSearchOpen] = useState(false)
  const { t } = useLang()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <RoughDefs />
          <ScrollManager />
          <ScrollProgress />
          <a
            href="#main"
            className="round sr-only z-50 rounded-full bg-ink px-4 py-2 font-bold text-on-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {t('Skip to content', 'အကြောင်းအရာသို့ ကျော်ရန်')}
          </a>
          <div className="flex min-h-svh flex-col">
            <Header onSearch={() => setSearchOpen(true)} />
            <Pages />
            <Footer />
          </div>
          <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
          <LegalNotice />
        </BrowserRouter>
    </MotionConfig>
  )
}
