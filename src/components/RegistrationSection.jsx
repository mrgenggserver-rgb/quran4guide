import React, { useEffect, useState } from 'react'
import { ArrowUpRight, CheckCircle2, ChevronDown } from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  district: '',
  institution: '',
  category: 'essay',
  consent: false,
}

export default function RegistrationSection() {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState({ type: '', message: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const handleCategorySelect = (event) => {
      if (event?.detail) {
        setForm((prev) => ({ ...prev, category: event.detail }))
      }
    }
    window.addEventListener('choose-category', handleCategorySelect)
    return () =>
      window.removeEventListener('choose-category', handleCategorySelect)
  }, [])

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus({ type: '', message: '' })

    if (!form.name || form.name.trim().length < 2) {
      setStatus({
        type: 'error',
        message: 'Please enter your full name (at least 2 characters).',
      })
      return
    }

    if (!form.consent) {
      setStatus({
        type: 'error',
        message: 'Please confirm that the information provided is accurate.',
      })
      return
    }

    setLoading(true)
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000'
      const response = await fetch(`${apiBase}/api/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit registration.')
      }

      setStatus({
        type: 'success',
        message:
          'Your registration has been received. The organising team will share the next steps.',
      })
      setForm(initialForm)
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err.message === 'Failed to fetch'
            ? 'Registration server is not connected yet. Start the backend or configure VITE_API_URL, then try again.'
            : err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="section register-section" id="register">
      <IslamicPattern id="register-girih" stroke="#D6A52B" opacity={0.04} />

      <div className="container">
        <div className="register-grid">
          <aside className="register-aside gsap-reveal">
            <span className="section-kicker section-kicker--light">
              Participant Registration
            </span>
            <h2 className="section-title section-title--light">
              Share Your Voice in the <em>Campaign.</em>
            </h2>

            <p>
              Complete the registration form to participate in Essay Writing,
              Poster Design, or Reels Making. Our organising team will reach out
              with official submission instructions.
            </p>

            <div className="register-highlights">
              <div className="register-highlight">
                <CheckCircle2 size={18} />
                <span>Open to youth, students &amp; creators statewide</span>
              </div>
              <div className="register-highlight">
                <CheckCircle2 size={18} />
                <span>₹54,000 total prize pool across 3 categories</span>
              </div>
              <div className="register-highlight">
                <CheckCircle2 size={18} />
                <span>Separate 1st, 2nd &amp; 3rd prizes per category</span>
              </div>
            </div>
          </aside>

          <form
            className="register-form-card gsap-reveal"
            onSubmit={handleSubmit}
          >
            <div className="register-form__head">
              <h3>Campaign Registration</h3>
              <span>* Required fields</span>
            </div>

            <div className="form-field">
              <label htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                minLength={2}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="reg-email">Email Address *</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-phone">Mobile Number *</label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  pattern="[0-9+\-\s]{10,15}"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="reg-district">District *</label>
                <input
                  id="reg-district"
                  name="district"
                  type="text"
                  value={form.district}
                  onChange={handleChange}
                  placeholder="Your district"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-institution">
                  College / Institution (Optional)
                </label>
                <input
                  id="reg-institution"
                  name="institution"
                  type="text"
                  value={form.institution}
                  onChange={handleChange}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-category">Competition Category *</label>
              <div className="select-wrapper">
                <select
                  id="reg-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="essay">Essay Writing</option>
                  <option value="poster">Poster Design</option>
                  <option value="reels">Reels Making</option>
                </select>
                <ChevronDown
                  size={18}
                  className="select-wrapper__chevron"
                  aria-hidden="true"
                />
              </div>
            </div>

            <label className="consent-field" htmlFor="reg-consent">
              <input
                id="reg-consent"
                type="checkbox"
                name="consent"
                checked={form.consent}
                onChange={handleChange}
              />
              <span>
                I confirm that the details provided are accurate and agree to be
                contacted by the campaign organisers regarding this
                registration.
              </span>
            </label>

            {status.message && (
              <div
                className={`form-status ${
                  status.type === 'success'
                    ? 'form-status--success'
                    : 'form-status--error'
                }`}
                role="status"
                aria-live="polite"
              >
                {status.message}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-submit"
              disabled={loading}
            >
              <span>{loading ? 'Submitting...' : 'Submit Registration'}</span>
              <ArrowUpRight size={17} />
            </button>

            <small className="privacy-note">
              Your information is used strictly for campaign registration and
              official communication.
            </small>
          </form>
        </div>
      </div>
    </section>
  )
}
