import React from 'react'
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clapperboard,
  PenLine,
} from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'
import {
  COMPETITION_DATE_RANGE,
  COMPETITION_DATE_RANGE_SHORT,
  COMPETITION_TOPICS,
} from '../config/competitionConfig.js'

const competitions = [
  {
    id: 'essay',
    badge: 'CATEGORY 01',
    title: 'Essay Writing',
    description:
      'Express your thoughts through words. Explore Islamic teachings, values, humanity and social responsibility.',
    icon: PenLine,
    rules: [
      'Choose any ONE of the four listed topics.',
      'Essay must be exactly 3 A4 pages.',
      'Handwritten essays are not allowed — must be computer-typed.',
      'Accept Microsoft Word documents only (.doc / .docx).',
      'PDF, JPG, PNG, and other formats will be rejected.',
      'Tamil and English languages are allowed.',
    ],
  },
  {
    id: 'reels',
    badge: 'CATEGORY 02',
    title: 'Reels Making',
    description:
      'Create engaging short videos that introduce Islamic teachings, values and perspectives to a wider audience.',
    icon: Clapperboard,
    rules: [
      'Reel duration must be 2–3 minutes.',
      'Publish your reel on Instagram first.',
      'Submit your Instagram Reel sharing link (no video upload required).',
      'Tamil and English languages are allowed.',
    ],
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
              Two Creative <em>Categories.</em>
            </h2>
          </div>
          <p className="section-header-split__desc">
            Select the format that best expresses your perspective. Submissions
            are open from <strong>{COMPETITION_DATE_RANGE}</strong>.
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

                <div className="competition-card__date">
                  <Calendar size={14} aria-hidden="true" />
                  <span>{COMPETITION_DATE_RANGE_SHORT}</span>
                </div>

                <ul className="competition-card__rules">
                  {item.rules.map((rule) => (
                    <li key={rule}>
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>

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

        <div className="topics-panel gsap-reveal">
          <div className="topics-panel__head">
            <span className="section-kicker">
              கட்டுரை போட்டி &amp; Reels போட்டி — தலைப்புகள்
            </span>
            <h3 className="topics-panel__title">
              Choose Any One of the Four Topics
            </h3>
            <p className="topics-panel__sub">
              Topic selection is mandatory for Essay Writing and available for
              Reels Making entries.
            </p>
          </div>

          <div className="topics-grid">
            {COMPETITION_TOPICS.map((topic) => (
              <div className="topic-item" key={topic.id}>
                <span className="topic-item__num">{topic.number}</span>
                <div className="topic-item__body">
                  <p className="topic-item__text" lang="ta">
                    {topic.title}
                  </p>
                  <p className="topic-item__text-en" lang="en">
                    {topic.titleEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
