import React from 'react'
import { Award, Medal, Trophy } from 'lucide-react'

const categoryPrizes = [
  {
    id: 'essay',
    title: 'Essay Writing',
    pool: '₹18,000',
    tiers: [
      { rank: '1st Prize', amount: '₹10,000', medal: '1st', tierClass: 'prize-tier--first', icon: Trophy },
      { rank: '2nd Prize', amount: '₹5,000', medal: '2nd', tierClass: 'prize-tier--second', icon: Award },
      { rank: '3rd Prize', amount: '₹3,000', medal: '3rd', tierClass: 'prize-tier--third', icon: Medal },
    ],
  },
  {
    id: 'poster',
    title: 'Poster Design',
    pool: '₹18,000',
    tiers: [
      { rank: '1st Prize', amount: '₹10,000', medal: '1st', tierClass: 'prize-tier--first', icon: Trophy },
      { rank: '2nd Prize', amount: '₹5,000', medal: '2nd', tierClass: 'prize-tier--second', icon: Award },
      { rank: '3rd Prize', amount: '₹3,000', medal: '3rd', tierClass: 'prize-tier--third', icon: Medal },
    ],
  },
  {
    id: 'reels',
    title: 'Reels Making',
    pool: '₹18,000',
    tiers: [
      { rank: '1st Prize', amount: '₹10,000', medal: '1st', tierClass: 'prize-tier--first', icon: Trophy },
      { rank: '2nd Prize', amount: '₹5,000', medal: '2nd', tierClass: 'prize-tier--second', icon: Award },
      { rank: '3rd Prize', amount: '₹3,000', medal: '3rd', tierClass: 'prize-tier--third', icon: Medal },
    ],
  },
]

export default function PrizesSection() {
  return (
    <section className="section prizes-section" id="prizes">
      <div className="container">
        <div className="prizes-header gsap-reveal">
          <div>
            <span className="section-kicker">Prize Announcement</span>
            <h2 className="section-title">
              Separate Recognition in <em>Every Category.</em>
            </h2>
          </div>

          <div className="prize-pool-badge" aria-label="Total Prize Pool 54,000 rupees">
            <div className="prize-pool-badge__icon" aria-hidden="true">
              <Trophy size={26} />
            </div>
            <div>
              <span className="prize-pool-badge__label">Total Prize Pool</span>
              <strong className="prize-pool-badge__amount">₹54,000</strong>
              <span className="prize-pool-badge__sub">
                ₹18,000 awarded in each of the 3 categories
              </span>
            </div>
          </div>
        </div>

        <div className="prize-categories-grid">
          {categoryPrizes.map((category) => (
            <article
              className="prize-category-card gsap-prize-card"
              key={category.id}
            >
              <div className="prize-category-card__head">
                <h3>{category.title}</h3>
                <span className="prize-category-card__tag">
                  Pool: {category.pool}
                </span>
              </div>

              <div className="prize-tiers">
                {category.tiers.map((tier) => {
                  const TierIcon = tier.icon
                  return (
                    <div
                      className={`prize-tier ${tier.tierClass}`}
                      key={tier.rank}
                    >
                      <div className="prize-tier__left">
                        <span className="prize-tier__medal" aria-hidden="true">
                          <TierIcon size={16} />
                        </span>
                        <span className="prize-tier__rank">{tier.rank}</span>
                      </div>
                      <strong className="prize-tier__amount">
                        {tier.amount}
                      </strong>
                    </div>
                  )
                })}
              </div>
            </article>
          ))}
        </div>

        <div className="prizes-note gsap-reveal">
          <Trophy size={18} />
          <span>
            Each competition — Essay Writing, Poster Design, and Reels Making —
            has its own independent 1st, 2nd, and 3rd prizes (not shared across
            categories).
          </span>
        </div>
      </div>
    </section>
  )
}
