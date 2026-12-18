import React from 'react'
import { CheckCircle2, Info } from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'

const guidelines = [
  {
    number: '01',
    title: 'Original work only',
    description:
      'All entries must be your own original creation. Copied artwork, plagiarised essays, or reused videos are not eligible.',
  },
  {
    number: '02',
    title: 'Respectful communication',
    description:
      'Content should reflect clarity, courtesy, and respect, making Islamic teachings approachable for diverse audiences.',
  },
  {
    number: '03',
    title: 'Submit under the correct competition category',
    description:
      'Register and submit your entry under the exact category you are participating in: Essay Writing, Poster Design, or Reels Making.',
  },
  {
    number: '04',
    title: 'Follow the official submission instructions',
    description:
      'Follow the submission instructions shared by the organisers once your registration is confirmed.',
  },
]

export default function GuidelinesSection() {
  return (
    <section className="section guidelines-section" id="guidelines">
      <IslamicPattern id="guidelines-girih" stroke="#075B25" opacity={0.035} />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="guidelines-layout">
          <div className="gsap-reveal">
            <span className="section-kicker">Competition Guidelines</span>
            <h2 className="section-title">
              Simple Standards for <em>Thoughtful Entries.</em>
            </h2>

            <div className="gold-divider" aria-hidden="true">
              <span className="gold-divider__line" />
              <span className="gold-divider__diamond" />
            </div>

            <div className="guidelines-intro-box">
              <div className="guidelines-intro-box__title">
                <Info size={16} />
                <span>Submission Specifications Notice</span>
              </div>
              <p>
                Detailed specifications — including word limits, video duration,
                file formats, submission deadlines, and judging criteria — will
                be officially announced and shared by the campaign organisers.
              </p>
            </div>
          </div>

          <div className="guidelines-list">
            {guidelines.map((item) => (
              <div className="guideline-item gsap-reveal" key={item.number}>
                <div className="guideline-item__num">{item.number}</div>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <CheckCircle2
                  size={20}
                  className="guideline-item__check"
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
