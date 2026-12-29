import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Clapperboard,
  Copy,
  FileText,
  Instagram,
  PenLine,
  Upload,
  X,
} from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'
import ThemedSelect from './ThemedSelect.jsx'
import {
  COMPETITION_DATE_RANGE,
  COMPETITION_END_LABEL,
  COMPETITION_LANGUAGES,
  COMPETITION_START_LABEL,
  COMPETITION_TOPICS,
  INVALID_INSTAGRAM_REEL_MSG,
  formatFileSize,
  getSubmissionWindowStatus,
  getTopicById,
  getTopicText,
  isValidInstagramReelUrl,
  validateEssayFile,
} from '../config/competitionConfig.js'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  district: '',
  institution: '',
  category: 'essay',
  language: 'tamil',
  topicId: '',
  instagramReelUrl: '',
  consent: false,
}

const CATEGORY_OPTIONS = [
  {
    value: 'essay',
    label: 'Essay Writing',
    description: '3 A4 pages • Word document (.doc / .docx)',
    icon: PenLine,
  },
  {
    value: 'reels',
    label: 'Reels Making',
    description: '2–3 mins • Instagram Reel sharing link',
    icon: Clapperboard,
  },
]

export default function RegistrationSection() {
  const [form, setForm] = useState(initialForm)
  const [essayFile, setEssayFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [reelError, setReelError] = useState('')
  const [topicError, setTopicError] = useState('')
  const [status, setStatus] = useState({ type: '', message: '' })
  const [confirmation, setConfirmation] = useState(null)
  const [copiedId, setCopiedId] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  const windowStatus = getSubmissionWindowStatus()
  const isWindowOpen = windowStatus === 'open'

  const languageOptions = useMemo(
    () =>
      COMPETITION_LANGUAGES.map((lang) => ({
        value: lang.value,
        label: lang.label,
        badge: lang.badge,
      })),
    []
  )

  const topicOptions = useMemo(() => {
    const emptyOption = {
      value: '',
      label:
        form.category === 'essay'
          ? form.language === 'english'
            ? 'Select one of the 4 topics...'
            : '4 தலைப்புகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்...'
          : form.language === 'english'
          ? 'No topic selected (optional)'
          : 'தலைப்பு தேவையில்லை (விருப்பம்)',
    }

    const mapped = COMPETITION_TOPICS.map((t) => ({
      value: t.id,
      label: getTopicText(t, form.language),
      badge: t.number,
      lang: form.language === 'english' ? 'en' : 'ta',
    }))

    return form.category === 'essay' ? mapped : [emptyOption, ...mapped]
  }, [form.category, form.language])

  useEffect(() => {
    const handleCategorySelect = (event) => {
      if (event?.detail === 'essay' || event?.detail === 'reels') {
        setForm((prev) => ({ ...prev, category: event.detail }))
        setFileError('')
        setReelError('')
        setTopicError('')
        setStatus({ type: '', message: '' })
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

    if (name === 'category') {
      setFileError('')
      setReelError('')
      setTopicError('')
      setStatus({ type: '', message: '' })
    }

    if (name === 'topicId' && value) {
      setTopicError('')
    }

    if (name === 'instagramReelUrl' && reelError) {
      if (isValidInstagramReelUrl(value)) {
        setReelError('')
      }
    }
  }

  const handleFileChange = (event) => {
    const selected = event.target.files?.[0] || null
    if (!selected) {
      setEssayFile(null)
      setFileError('')
      return
    }

    const validationError = validateEssayFile(selected)
    if (validationError) {
      setEssayFile(null)
      setFileError(validationError)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setEssayFile(selected)
    setFileError('')
  }

  const handleClearFile = () => {
    setEssayFile(null)
    setFileError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleReelBlur = () => {
    if (form.instagramReelUrl.trim() && !isValidInstagramReelUrl(form.instagramReelUrl)) {
      setReelError(INVALID_INSTAGRAM_REEL_MSG)
    } else {
      setReelError('')
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus({ type: '', message: '' })

    if (!isWindowOpen) {
      setStatus({
        type: 'error',
        message:
          windowStatus === 'upcoming'
            ? `Submissions are not open yet. The submission period is ${COMPETITION_DATE_RANGE} (IST).`
            : `The submission period (${COMPETITION_DATE_RANGE}) has closed.`,
      })
      return
    }

    if (!form.name || form.name.trim().length < 2) {
      setStatus({
        type: 'error',
        message: 'Please enter your full name (at least 2 characters).',
      })
      return
    }

    const selectedTopicObj = getTopicById(form.topicId)
    const selectedTopicText = selectedTopicObj
      ? getTopicText(selectedTopicObj, form.language)
      : ''

    if (form.category === 'essay') {
      if (!selectedTopicObj) {
        const msg = 'Please select one of the four Essay Writing topics.'
        setTopicError(msg)
        setStatus({ type: 'error', message: msg })
        return
      }

      const uploadError = validateEssayFile(essayFile)
      if (uploadError) {
        setFileError(uploadError)
        setStatus({ type: 'error', message: uploadError })
        return
      }
    } else if (form.category === 'reels') {
      if (!isValidInstagramReelUrl(form.instagramReelUrl)) {
        setReelError(INVALID_INSTAGRAM_REEL_MSG)
        setStatus({ type: 'error', message: INVALID_INSTAGRAM_REEL_MSG })
        return
      }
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
      const formData = new FormData()
      formData.append('name', form.name.trim())
      formData.append('email', form.email.trim())
      formData.append('phone', form.phone.trim())
      formData.append('district', form.district.trim())
      formData.append('institution', form.institution.trim())
      formData.append('category', form.category)
      formData.append('language', form.language)
      formData.append('topic', selectedTopicText)
      formData.append('consent', String(form.consent))

      if (form.category === 'essay' && essayFile) {
        formData.append('essayDocument', essayFile)
      } else if (form.category === 'reels') {
        formData.append('instagramReelUrl', form.instagramReelUrl.trim())
      }

      const response = await fetch(`${apiBase}/api/registrations`, {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit registration.')
      }

      const submittedEmail = form.email.trim().toLowerCase()
      setStatus({
        type: 'success',
        message:
          data.message ||
          'Your registration and submission have been received successfully.',
      })
      setConfirmation({
        trackingId: data.trackingId || '',
        email: submittedEmail,
        emailSent: Boolean(data.emailSent),
      })
      setEssayFile(null)
      setFileError('')
      setReelError('')
      setTopicError('')
      if (fileInputRef.current) fileInputRef.current.value = ''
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
              Complete the form to submit your entry for Essay Writing (.doc /
              .docx Word document) or Reels Making (Instagram Reel sharing
              link). Both Tamil and English entries are welcome.
            </p>

            <div className="register-window-card">
              <div className="register-window-card__head">
                <Calendar size={17} aria-hidden="true" />
                <span>Submission Period</span>
              </div>
              <strong className="register-window-card__dates">
                {COMPETITION_DATE_RANGE}
              </strong>
              <span
                className={`register-window-badge register-window-badge--${windowStatus}`}
              >
                {windowStatus === 'open' && 'Submissions Open'}
                {windowStatus === 'upcoming' &&
                  `Opens ${COMPETITION_START_LABEL}`}
                {windowStatus === 'closed' && `Closed ${COMPETITION_END_LABEL}`}
              </span>
            </div>

            <div className="register-highlights">
              <div className="register-highlight">
                <CheckCircle2 size={18} />
                <span>Open to youth, students &amp; creators statewide</span>
              </div>
              <div className="register-highlight">
                <CheckCircle2 size={18} />
                <span>₹40,000 total prize pool across 2 categories</span>
              </div>
              <div className="register-highlight">
                <CheckCircle2 size={18} />
                <span>Separate 1st, 2nd, 3rd &amp; 2 consolation prizes per category</span>
              </div>
            </div>
          </aside>

          <form
            className="register-form-card gsap-reveal"
            onSubmit={handleSubmit}
            noValidate={false}
          >
            <div className="register-form__head">
              <h3>Campaign Submission</h3>
              <span>* Required fields</span>
            </div>

            <div className="guidelines-intro-box register-schedule-box">
              <div className="guidelines-intro-box__title">
                <Calendar size={16} />
                <span>Competition Schedule</span>
              </div>
              <p>
                <strong>{COMPETITION_DATE_RANGE}</strong> (IST, 12:00 PM).
                Please ensure your Essay Word document (<code>.doc</code> /{' '}
                <code>.docx</code>) or Instagram Reel sharing link is
                submitted within this period.
              </p>
            </div>

            {!isWindowOpen && (
              <div
                className="form-status form-status--notice"
                role="status"
                aria-live="polite"
              >
                {windowStatus === 'upcoming'
                  ? `Submissions open on ${COMPETITION_START_LABEL} and close on ${COMPETITION_END_LABEL} (IST). You can prepare and preview your form details below.`
                  : `Submissions closed on ${COMPETITION_END_LABEL} (IST).`}
              </div>
            )}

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

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="reg-category">Competition Category *</label>
                <ThemedSelect
                  id="reg-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  options={CATEGORY_OPTIONS}
                  placeholder="Select category..."
                />
              </div>

              <div className="form-field">
                <label htmlFor="reg-language">Language *</label>
                <ThemedSelect
                  id="reg-language"
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  options={languageOptions}
                  placeholder="Select language..."
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="reg-topic">
                Topic {form.category === 'essay' ? '*' : (
                  <span className="field-optional">(Optional)</span>
                )}
              </label>
              <ThemedSelect
                id="reg-topic"
                name="topicId"
                value={form.topicId}
                onChange={handleChange}
                options={topicOptions}
                invalid={Boolean(topicError)}
                wrapText
                placeholder={
                  form.category === 'essay'
                    ? form.language === 'english'
                      ? 'Select one of the 4 topics...'
                      : '4 தலைப்புகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்...'
                    : form.language === 'english'
                    ? 'Select a topic (optional)...'
                    : 'தலைப்பைத் தேர்ந்தெடுக்கவும் (விருப்பம்)...'
                }
              />
              {topicError && (
                <p className="field-error" role="alert">
                  {topicError}
                </p>
              )}
            </div>

            {form.category === 'essay' ? (
              <div className="form-field">
                <div className="category-rules-box">
                  <strong>Essay Writing Requirements:</strong> Exactly 3 A4
                  pages, computer-typed only (no handwritten essays). Microsoft
                  Word documents only (<code>.doc</code> / <code>.docx</code>).
                  PDF, JPG, and PNG are rejected.
                </div>

                <label htmlFor="reg-essay-file">
                  Word Document Upload (.doc / .docx) *
                </label>

                <div
                  className={`file-upload-box ${
                    fileError ? 'file-upload-box--error' : ''
                  } ${essayFile ? 'file-upload-box--selected' : ''}`}
                >
                  <input
                    ref={fileInputRef}
                    id="reg-essay-file"
                    name="essayDocument"
                    type="file"
                    accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    aria-describedby="reg-essay-helper reg-essay-error"
                    aria-invalid={Boolean(fileError)}
                  />

                  {essayFile ? (
                    <div className="file-upload-selected">
                      <FileText size={20} aria-hidden="true" />
                      <div className="file-upload-selected__info">
                        <strong>{essayFile.name}</strong>
                        <span>{formatFileSize(essayFile.size)}</span>
                      </div>
                      <button
                        type="button"
                        className="file-upload-clear"
                        onClick={handleClearFile}
                        aria-label="Remove selected Word document"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="reg-essay-file"
                      className="file-upload-prompt"
                    >
                      <Upload size={22} aria-hidden="true" />
                      <span>
                        <strong>Click to upload</strong> your Word document
                      </span>
                      <small>.doc or .docx only • Max 10 MB</small>
                    </label>
                  )}
                </div>

                <p id="reg-essay-helper" className="field-helper">
                  Accepted formats: Microsoft Word (<code>.doc</code>,{' '}
                  <code>.docx</code>) only. PDF, JPG, PNG, and other formats are
                  not permitted.
                </p>
                {fileError && (
                  <p id="reg-essay-error" className="field-error" role="alert">
                    {fileError}
                  </p>
                )}
              </div>
            ) : (
              <div className="form-field">
                <div className="category-rules-box">
                  <strong>Reels Making Requirements:</strong> Duration must be
                  2–3 minutes. Publish your reel on Instagram first and submit
                  its sharing link below. No video file upload is required.
                </div>

                <label htmlFor="reg-reel-url">Instagram Reel URL *</label>
                <div className="input-icon-wrap">
                  <span className="input-icon-prefix">
                    <Instagram size={18} aria-hidden="true" />
                  </span>
                  <input
                    id="reg-reel-url"
                    name="instagramReelUrl"
                    type="url"
                    inputMode="url"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={form.instagramReelUrl}
                    onChange={handleChange}
                    onBlur={handleReelBlur}
                    placeholder="https://www.instagram.com/reel/..."
                    className={reelError ? 'input-invalid' : ''}
                    aria-describedby="reg-reel-helper reg-reel-error"
                    aria-invalid={Boolean(reelError)}
                    required
                  />
                </div>
                <p id="reg-reel-helper" className="field-helper">
                  Publish your 2–3 minute reel publicly on Instagram and paste
                  the sharing link here.
                </p>
                {reelError && (
                  <p id="reg-reel-error" className="field-error" role="alert">
                    {reelError}
                  </p>
                )}
              </div>
            )}

            <label className="consent-field" htmlFor="reg-consent">
              <input
                id="reg-consent"
                type="checkbox"
                name="consent"
                checked={form.consent}
                onChange={handleChange}
              />
              <span>
                I confirm that this entry is my original work, the details
                provided are accurate, and I agree to be contacted by the
                campaign organisers.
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

            {confirmation?.trackingId && (
              <div className="submission-confirm-card">
                <div className="submission-confirm-card__head">
                  <span>Your Tracking ID</span>
                  <button
                    type="button"
                    className="track-copy-btn"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(confirmation.trackingId)
                        setCopiedId(true)
                        setTimeout(() => setCopiedId(false), 1800)
                      } catch {
                        // ignore clipboard errors
                      }
                    }}
                  >
                    {copiedId ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedId ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <strong className="submission-confirm-card__id">
                  {confirmation.trackingId}
                </strong>
                <p>
                  {confirmation.emailSent
                    ? `A confirmation email with this Tracking ID has been sent to ${confirmation.email}.`
                    : `Save this Tracking ID and use ${confirmation.email} to check your submission status anytime.`}
                </p>
                <a
                  href={`/track?id=${encodeURIComponent(
                    confirmation.trackingId
                  )}&email=${encodeURIComponent(confirmation.email)}`}
                  className="btn btn-gold submission-confirm-card__btn"
                >
                  <span>Track Your Status</span>
                  <ArrowUpRight size={16} />
                </a>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-submit"
              disabled={loading || !isWindowOpen}
            >
              <span>
                {loading
                  ? 'Submitting...'
                  : !isWindowOpen
                  ? windowStatus === 'upcoming'
                    ? `Opens ${COMPETITION_START_LABEL}`
                    : 'Submissions Closed'
                  : 'Submit Entry'}
              </span>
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
