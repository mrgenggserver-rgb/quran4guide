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
  driveLink: '',
  consent: false,
}

const INVALID_DRIVE_LINK_MSG =
  'Please enter a valid Google Drive file or folder sharing link (e.g. https://drive.google.com/file/d/... or https://drive.google.com/drive/folders/...).'

export function isValidGoogleDriveLink(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return true

  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return false
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
  if (parsed.hostname.toLowerCase() !== 'drive.google.com') return false

  const path = parsed.pathname
  const idParam = parsed.searchParams.get('id') || ''

  const isFileLink = /^\/file\/(?:u\/\d+\/)?d\/[A-Za-z0-9_-]{6,}(?:\/.*)?$/.test(
    path
  )
  const isFolderLink =
    /^\/drive\/(?:u\/\d+\/)?folders\/[A-Za-z0-9_-]{6,}(?:\/.*)?$/.test(path)
  const isIdQueryLink =
    /^\/(?:open|uc|folderview)\/?$/.test(path) &&
    /^[A-Za-z0-9_-]{6,}$/.test(idParam)

  return isFileLink || isFolderLink || isIdQueryLink
}

function GoogleDriveIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path d="M8.4 3.5h7.2l6.2 10.7-3.6 6.3H5.8L2.2 14.2 8.4 3.5z" fill="#FFF9E9" />
      <path d="M8.4 3.5h7.2l6.2 10.7h-7.2L8.4 3.5z" fill="#D6A52B" />
      <path d="M2.2 14.2L8.4 3.5 12 9.7 5.8 20.5 2.2 14.2z" fill="#075B25" />
      <path d="M5.8 20.5l3.6-6.3h12.4l-3.6 6.3H5.8z" fill="#102F70" />
    </svg>
  )
}

export default function RegistrationSection() {
  const [form, setForm] = useState(initialForm)
  const [driveError, setDriveError] = useState('')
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
    if (name === 'driveLink' && driveError) {
      if (isValidGoogleDriveLink(value)) {
        setDriveError('')
      }
    }
  }

  const handleDriveBlur = () => {
    if (!isValidGoogleDriveLink(form.driveLink)) {
      setDriveError(INVALID_DRIVE_LINK_MSG)
    } else {
      setDriveError('')
    }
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

    if (!isValidGoogleDriveLink(form.driveLink)) {
      setDriveError(INVALID_DRIVE_LINK_MSG)
      setStatus({
        type: 'error',
        message: INVALID_DRIVE_LINK_MSG,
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
      const payload = {
        ...form,
        driveLink: form.driveLink.trim(),
      }
      const response = await fetch(`${apiBase}/api/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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
      setDriveError('')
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
              Poster Design, or Reels Making. You can also include your Google
              Drive submission link now or share it later.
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
            noValidate={false}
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
                  College / Institution{' '}
                  <span className="field-optional">(Optional)</span>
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

            <div className="form-field">
              <label htmlFor="reg-drive-link">
                Google Drive Submission Link{' '}
                <span className="field-optional">(Optional)</span>
              </label>
              <div className="input-icon-wrap">
                <span className="input-icon-prefix">
                  <GoogleDriveIcon />
                </span>
                <input
                  id="reg-drive-link"
                  name="driveLink"
                  type="url"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={form.driveLink}
                  onChange={handleChange}
                  onBlur={handleDriveBlur}
                  placeholder="Paste your Google Drive shareable link here"
                  className={driveError ? 'input-invalid' : ''}
                  aria-describedby="reg-drive-helper reg-drive-error"
                  aria-invalid={Boolean(driveError)}
                />
              </div>
              <p id="reg-drive-helper" className="field-helper">
                Upload your essay, poster or reels video to Google Drive, enable
                access for anyone with the link, and paste the shareable link
                here.
              </p>
              {driveError && (
                <p id="reg-drive-error" className="field-error" role="alert">
                  {driveError}
                </p>
              )}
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
