import React from 'react'
import { Compass, MessageCircleHeart, ShieldCheck } from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'

const pillars = [
  {
    icon: Compass,
    title: 'Authentic Understanding',
    text: 'Encouraging direct learning rooted in clarity, context, and authentic Islamic teachings.',
  },
  {
    icon: MessageCircleHeart,
    title: 'Welcoming Dialogue',
    text: 'Creating a respectful space for questions, reflection, and shared human values.',
  },
  {
    icon: ShieldCheck,
    title: 'Dignity & Respect',
    text: 'Presenting the message of Islam thoughtfully, with humility and respect for every listener.',
  },
]

export default function DawahSection() {
  return (
    <section className="section dawah-section" id="dawah-purpose">
      <IslamicPattern id="dawah-girih" stroke="#F1D88A" opacity={0.075} />

      <div className="container">
        <div className="dawah-inner dawah-card gsap-reveal">
          <span className="section-kicker section-kicker--light">
            The Purpose of Dawah
          </span>
          <h2 className="section-title section-title--light">
            “An Invitation to <em>Discover Islam</em>”
          </h2>

          <div className="gold-divider" aria-hidden="true">
            <span className="gold-divider__line" />
            <span className="gold-divider__diamond" />
            <span className="gold-divider__line" />
          </div>

          <p className="dawah-copy">
            Our aim is to share the message of Islam and help people understand
            its teachings, values and way of life through knowledge, dialogue
            and meaningful engagement.
          </p>

          <div className="dawah-pillars">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div className="dawah-pillar" key={title}>
                <Icon size={22} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
