import React from 'react'
import { Calendar, CheckCircle2 } from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'
import { COMPETITION_DATE_RANGE } from '../config/competitionConfig.js'

const guidelines = [
  {
    number: '01',
    title: 'Essay Writing rules & format',
    description:
      'Choose any ONE of the four listed topics. Essays must be exactly 3 A4 pages, computer-typed only (no handwritten essays), in Tamil or English, and uploaded as a Microsoft Word document (.doc or .docx) only.',
  },
  {
    number: '02',
    title: 'Reels Making rules & link submission',
    description:
      'Create a 2–3 minute reel in Tamil or English, publish it on Instagram, and submit your public Instagram Reel sharing link. Video file uploads are not required.',
  },
  {
    number: '03',
    title: 'Original & respectful entries',
    description:
      'All entries must be your own original creation. Plagiarised essays or reused videos are not eligible. Keep communication clear, courteous, and respectful.',
  },
  {
    number: '04',
    title: 'Submission window',
    description: `Entries are accepted strictly between ${COMPETITION_DATE_RANGE} (IST, 12:00 PM). Unsupported file types such as PDF, JPG, or PNG are automatically rejected for essay submissions.`,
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
                <Calendar size={16} />
                <span>Competition Schedule</span>
              </div>
              <p>
                <strong>{COMPETITION_DATE_RANGE} (IST, 12:00 PM).</strong> Please ensure
                your Essay Word document (<code>.doc</code> / <code>.docx</code>
                ) or Instagram Reel sharing link is submitted within this
                period.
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
