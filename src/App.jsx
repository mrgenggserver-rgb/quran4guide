import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import AboutSection from './components/AboutSection.jsx'
import DawahSection from './components/DawahSection.jsx'
import CompetitionsSection from './components/CompetitionsSection.jsx'
import PrizesSection from './components/PrizesSection.jsx'
import GuidelinesSection from './components/GuidelinesSection.jsx'
import RegistrationSection from './components/RegistrationSection.jsx'
import Footer from './components/Footer.jsx'
import AdminPage from './components/AdminPage.jsx'
import TrackStatusPage from './components/TrackStatusPage.jsx'

gsap.registerPlugin(ScrollTrigger)

function getActivePage() {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === '/admin' || window.location.hash === '#admin') return 'admin'
  if (path === '/track' || window.location.hash === '#track') return 'track'
  return 'home'
}

export default function App() {
  const rootRef = useRef(null)
  const [activePage, setActivePage] = useState(getActivePage)
  const isSpecialRoute = activePage !== 'home'

  useEffect(() => {
    const syncRoute = () => setActivePage(getActivePage())
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
    }
  }, [])

  useEffect(() => {
    if (isSpecialRoute) return undefined
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        // 1. Hero staggered text & visual entrance
        const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        heroTl
          .from('.gsap-hero-item', {
            y: 26,
            opacity: 0,
            duration: 0.72,
            stagger: 0.1,
            clearProps: 'transform,opacity',
          })
          .from(
            '.gsap-hero-visual',
            {
              y: 28,
              scale: 0.96,
              opacity: 0,
              duration: 0.85,
              clearProps: 'transform,opacity',
            },
            '-=0.52'
          )

        // 2. Subtle floating geometric star ornaments
        gsap.to('.gsap-float-slow', {
          y: -10,
          rotation: 12,
          duration: 4.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })

        gsap.to('.gsap-float-reverse', {
          y: 9,
          rotation: -14,
          duration: 4.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })

        // 3. Subtle geometric pattern background drift
        gsap.to('.islamic-pattern-bg svg', {
          scale: 1.03,
          duration: 12,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })

        // 4. Scroll-triggered section reveals
        gsap.utils.toArray('.gsap-reveal').forEach((element) => {
          gsap.from(element, {
            y: 26,
            opacity: 0,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          })
        })

        // 5. Competition cards staggered reveal
        gsap.from('.gsap-competition-card', {
          y: 30,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.competitions-grid',
            start: 'top 86%',
            once: true,
          },
        })

        // 6. Prize category cards staggered reveal
        gsap.from('.gsap-prize-card', {
          y: 30,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.prize-categories-grid',
            start: 'top 86%',
            once: true,
          },
        })
      }, rootRef)

      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [isSpecialRoute])

  if (activePage === 'admin') {
    return <AdminPage />
  }

  if (activePage === 'track') {
    return <TrackStatusPage />
  }

  return (
    <div ref={rootRef} className="app-shell">
      <Navbar />
      <main>
        <Hero />
        <AboutSection />
        <DawahSection />
        <CompetitionsSection />
        <PrizesSection />
        <GuidelinesSection />
        <RegistrationSection />
      </main>
      <Footer />
    </div>
  )
}


