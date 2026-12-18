import React from 'react'
import { ArrowRight, ArrowUpRight, Clapperboard, Palette, PenLine } from 'lucide-react'
import { IslamicPattern, StarOrnament } from './IslamicPattern.jsx'

const activities = [
  { label: 'Essay Writing Competition', icon: PenLine },
  { label: 'Poster Design Competition', icon: Palette },
  { label: 'Reels Making Competition', icon: Clapperboard },
]

export default function Hero() {
  return (
    <section className="hero" id="home">
      <IslamicPattern id="hero-girih" stroke="#D6A52B" opacity={0.075} />
      <div className="hero__glow-top" aria-hidden="true" />
      <div className="hero__glow-bottom" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__content">
          <div className="hero__badge gsap-hero-item">
            <span className="hero__badge-dot" aria-hidden="true" />
            <span>STATEWIDE DIGITAL CAMPAIGN</span>
          </div>

          <h1 className="hero__headline gsap-hero-item">
            Discover Islam.
            <span className="hero__headline-accent">
              Understand Its Message.
            </span>
          </h1>

          <div className="gold-divider gsap-hero-item" aria-hidden="true">
            <span className="gold-divider__line" />
            <span className="gold-divider__diamond" />
            <span className="gold-divider__line" />
          </div>

          <p className="hero__desc gsap-hero-item">
            An opportunity to explore the teachings, values and perspectives of
            Islam through creativity, knowledge and meaningful expression.
          </p>

          <div className="hero__activities gsap-hero-item">
            {activities.map(({ label, icon: Icon }) => (
              <span key={label} className="hero__activity-pill">
                <Icon size={15} />
                {label}
              </span>
            ))}
          </div>

          <div className="hero__actions gsap-hero-item">
            <a href="#competitions" className="btn btn-primary">
              Explore Competitions
              <ArrowRight size={16} />
            </a>
            <a href="#register" className="btn btn-gold">
              Register Now
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>

        <div className="hero__visual gsap-hero-visual">
          <div className="hero-float hero-float--star-top gsap-float-slow">
            <StarOrnament size={40} />
          </div>
          <div className="hero-float hero-float--star-bottom gsap-float-reverse">
            <StarOrnament size={30} />
          </div>

          <div className="hero-arch">
            <div className="hero-arch__logo-ring">
              <img
                src="/images/organisation-logo.jpg"
                alt="Statewide Digital Campaign Official Seal"
                className="hero-arch__logo"
              />
            </div>

            <span className="hero-arch__eyebrow">Official Initiative</span>
            <h2 className="hero-arch__title">Knowledge &amp; Creativity</h2>
            <p className="hero-arch__sub">
              Writing, visual design &amp; digital storytelling
            </p>

            <div className="hero-arch__stats">
              <div className="hero-arch__stat">
                <strong>03</strong>
                <span>Categories</span>
              </div>
              <div className="hero-arch__stat">
                <strong>₹54,000</strong>
                <span>Prize Pool</span>
              </div>
              <div className="hero-arch__stat">
                <strong>09</strong>
                <span>Winners</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
