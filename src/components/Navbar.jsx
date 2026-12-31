import React, { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'About Campaign', href: '#about' },
  { label: 'Nenjodu', href: 'https://thisaitamil.com', external: true },
  { label: 'Competitions', href: '#competitions' },
  { label: 'Prizes', href: '#prizes' },
  { label: 'Guidelines', href: '#guidelines' },
  { label: 'Track Status', href: '/track' },
  { label: 'Register', href: '#register' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <a
          href="#home"
          className="brand-lockup"
          aria-label="Quran – Guide for Life Home"
          onClick={closeMenu}
        >
          <div className="brand-logo-wrap">
            <img
              src="/images/new%20logo.jpeg"
              alt="Quran – Guide for Life Official Logo"
              className="brand-logo-img"
            />
          </div>
          <span className="brand-text">
            <span className="brand-text__title">Quran – Guide for Life</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              {...(item.external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a href="#register" className="btn nav-cta">
            Register Now
            <ArrowUpRight size={15} />
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <nav
        className={`mobile-drawer ${menuOpen ? 'mobile-drawer--open' : ''}`}
        aria-label="Mobile navigation"
      >
        {navLinks.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={closeMenu}
            {...(item.external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
          >
            {item.label}
          </a>
        ))}
        <a href="#register" className="btn btn-gold" onClick={closeMenu}>
          Register Now
          <ArrowUpRight size={16} />
        </a>
      </nav>
    </header>
  )
}
