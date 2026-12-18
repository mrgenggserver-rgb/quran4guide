import React from 'react'
import { BookOpen, HeartHandshake, Sparkles } from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'

const principles = [
  { text: 'Knowledge over assumptions.', icon: BookOpen },
  { text: 'Dialogue with mutual respect.', icon: HeartHandshake },
  { text: 'Creativity with purpose.', icon: Sparkles },
]

export default function AboutSection() {
  return (
    <section className="section about-section" id="about">
      <IslamicPattern id="about-girih" stroke="#075B25" opacity={0.035} />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="about-grid">
          <div className="about-card-frame gsap-reveal">
            <span className="section-kicker">About The Campaign</span>
            <h2 className="section-title">
              A Meaningful Invitation to{' '}
              <em>Learn and Understand.</em>
            </h2>

            <div className="gold-divider" aria-hidden="true">
              <span className="gold-divider__line" />
              <span className="gold-divider__diamond" />
            </div>

            <blockquote className="about-quote">
              “Openness, thoughtful dialogue, and creative expression build
              bridges of understanding across communities.”
            </blockquote>
          </div>

          <div className="about-copy gsap-reveal">
            <p className="about-lead">
              The Statewide Digital Campaign is an initiative to introduce the
              teachings, values and perspectives of Islam to people from
              different backgrounds through openness, knowledge and respect.
            </p>
            <p>
              Through creative competitions, participants can explore Islamic
              teachings and communicate meaningful ideas through writing, visual
              storytelling and short-form videos.
            </p>

            <div className="principles-list">
              {principles.map(({ text, icon: Icon }) => (
                <div className="principle-item" key={text}>
                  <span className="principle-item__icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="principle-item__text">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
