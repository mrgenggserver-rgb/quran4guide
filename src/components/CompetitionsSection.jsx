import React from 'react'
import { ArrowUpRight, Clapperboard, Palette, PenLine } from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'

const competitions = [
  {
    id: 'essay',
    badge: 'CATEGORY 01',
    title: 'Essay Writing',
    description:
      'Express your thoughts through words. Explore Islamic teachings, values, humanity and social responsibility.',
    icon: PenLine,
  },
  {
    id: 'poster',
    badge: 'CATEGORY 02',
    title: 'Poster Design',
    description:
      'Communicate meaningful messages about Islam through innovative visual designs and creative artwork.',
    icon: Palette,
  },
  {
    id: 'reels',
    badge: 'CATEGORY 03',
    title: 'Reels Making',
    description:
      'Create engaging short videos that introduce Islamic teachings, values and perspectives to a wider audience.',
    icon: Clapperboard,
  },
]

export default function CompetitionsSection() {
  const handleSelectCategory = (categoryId) => {
    window.dispatchEvent(
      new CustomEvent('choose-category', { detail: categoryId })
    )
  }

  return (
    <section className="section competitions-section" id="competitions">
      <IslamicPattern id="comp-girih" stroke="#D6A52B" opacity={0.05} />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="section-header-split gsap-reveal">
          <div>
            <span className="section-kicker">Competitions</span>
            <h2 className="section-title">
              Three Creative <em>Categories.</em>
            </h2>
          </div>
          <p className="section-header-split__desc">
            Select the format that best expresses your perspective. Every
            category welcomes original ideas grounded in knowledge and respect.
          </p>
        </div>

        <div className="competitions-grid">
          {competitions.map((item) => {
            const Icon = item.icon
            return (
              <article
                className="competition-card gsap-competition-card"
                key={item.id}
              >
                <div className="competition-card__top">
                  <span className="competition-card__num">{item.badge}</span>
                  <span className="competition-card__icon" aria-hidden="true">
                    <Icon size={22} />
                  </span>
                </div>

                <h3 className="competition-card__title">{item.title}</h3>
                <p className="competition-card__desc">{item.description}</p>

                <div className="competition-card__footer">
                  <a
                    href="#register"
                    className="btn competition-card__btn"
                    onClick={() => handleSelectCategory(item.id)}
                  >
                    <span>Explore / Register</span>
                    <ArrowUpRight size={17} />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
