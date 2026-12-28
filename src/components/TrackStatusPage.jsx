import React, { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Instagram,
  Mail,
  Search,
} from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'
import {
  COMPETITION_DATE_RANGE,
  formatCategoryLabel,
  formatFileSize,
  formatLanguageLabel,
  getStatusMeta,
} from '../config/competitionConfig.js'

function getApiBase() {
  return import.meta.env.VITE_API_URL || 'http://localhost:5000'
}

function formatDateTime(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export default function TrackStatusPage() {
  const [trackingId, setTrackingId] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submission, setSubmission] = useState(null)
  const [copied, setCopied] = useState(false)

  const performLookup = useCallback(async (idValue, emailValue) => {
    const cleanId = String(idValue || '').trim().toUpperCase()
    const cleanEmail = String(emailValue || '').trim().toLowerCase()

    if (!cleanId || !cleanEmail) {
      setError('Please enter both your Tracking ID and registered email address.')
      return
    }

    setLoading(true)
    setError('')
    setSubmission(null)

    try {
      const params = new URLSearchParams({ id: cleanId, email: cleanEmail })
      const res = await fetch(
        `${getApiBase()}/api/registrations/track?${params.toString()}`
      )
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Unable to find your submission.')
      }

      setSubmission(data.submission)
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Could not reach the server. Please try again in a moment.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const idParam = params.get('id') || ''
    const emailParam = params.get('email') || ''

    if (idParam) setTrackingId(idParam.toUpperCase())
    if (emailParam) setEmail(emailParam)
    if (idParam && emailParam) {
      performLookup(idParam, emailParam)
    }
  }, [performLookup])

  const handleSubmit = (event) => {
    event.preventDefault()
    performLookup(trackingId, email)
  }

  const handleCopyId = async () => {
    if (!submission?.trackingId) return
    try {
      await navigator.clipboard.writeText(submission.trackingId)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable on non-HTTPS contexts
    }
  }

  const statusMeta = submission ? getStatusMeta(submission.status) : null
  const timeline = submission?.statusHistory
    ? [...submission.statusHistory].reverse()
    : []

  return (
    <div className="track-shell">
      <header className="admin-header">
        <div className="container admin-header__inner">
          <a href="/" className="admin-brand">
            <img
              src="/images/organisation-logo.jpg"
              alt="Quran – Guide for Life Logo"
              className="admin-brand__logo"
            />
            <div>
              <strong>Quran – Guide for Life</strong>
              <span>Submission Status Tracker</span>
            </div>
          </a>

          <div className="admin-header__actions">
            <a href="/" className="btn admin-btn-ghost">
              <ArrowLeft size={16} />
              <span>Back to Campaign</span>
            </a>
          </div>
        </div>
      </header>

      <main className="track-main">
        <IslamicPattern id="track-girih" stroke="#D6A52B" opacity={0.045} />

        <div className="container track-container">
          <div className="track-hero">
            <span className="section-kicker">Track Your Entry</span>
            <h1>Check Submission Status</h1>
            <p>
              Enter the <strong>Tracking ID</strong> from your confirmation
              email and your registered email address to view your live review
              status.
            </p>
            <div className="track-hero__date">
              <Calendar size={14} aria-hidden="true" />
              <span>{COMPETITION_DATE_RANGE}</span>
            </div>
          </div>

          <form className="track-form-card" onSubmit={handleSubmit}>
            <div className="track-form-grid">
              <div className="form-field">
                <label htmlFor="track-id">Tracking ID *</label>
                <input
                  id="track-id"
                  type="text"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value.toUpperCase())}
                  placeholder="e.g. QGL-2026-8K4M2P"
                  autoCapitalize="characters"
                  spellCheck={false}
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="track-email">Registered Email *</label>
                <input
                  id="track-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="form-status form-status--error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary track-submit-btn"
              disabled={loading}
            >
              <Search size={17} />
              <span>{loading ? 'Checking Status...' : 'Track Status'}</span>
            </button>
          </form>

          {submission && statusMeta && (
            <section className="track-result-card" aria-live="polite">
              <div className="track-result__head">
                <div>
                  <span className="track-result__eyebrow">Tracking ID</span>
                  <div className="track-result__id-row">
                    <strong>{submission.trackingId}</strong>
                    <button
                      type="button"
                      className="track-copy-btn"
                      onClick={handleCopyId}
                      aria-label="Copy Tracking ID"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <span className={`status-badge ${statusMeta.className}`}>
                  {statusMeta.label}
                </span>
              </div>

              <p className="track-result__status-desc">
                {statusMeta.description}
              </p>

              {submission.statusNote && (
                <div className="track-note-box">
                  <strong>Note from Organisers</strong>
                  <p>{submission.statusNote}</p>
                </div>
              )}

              <div className="track-details-grid">
                <div className="track-detail-item">
                  <span>Participant</span>
                  <strong>{submission.name}</strong>
                </div>
                <div className="track-detail-item">
                  <span>Competition</span>
                  <strong>{formatCategoryLabel(submission.category)}</strong>
                </div>
                <div className="track-detail-item">
                  <span>Language</span>
                  <strong>{formatLanguageLabel(submission.language)}</strong>
                </div>
                <div className="track-detail-item">
                  <span>Submitted On</span>
                  <strong>{formatDateTime(submission.createdAt)}</strong>
                </div>
              </div>

              {submission.topic && (
                <div className="track-topic-box">
                  <span>Selected Topic</span>
                  <p lang="ta">{submission.topic}</p>
                </div>
              )}

              {submission.category === 'essay' && submission.essayFileName && (
                <div className="track-attachment">
                  <FileText size={18} aria-hidden="true" />
                  <div>
                    <strong>{submission.essayFileName}</strong>
                    <span>
                      Word Document • {formatFileSize(submission.essayFileSize)}
                    </span>
                  </div>
                </div>
              )}

              {submission.instagramReelUrl && (
                <div className="track-attachment">
                  <Instagram size={18} aria-hidden="true" />
                  <div className="track-attachment__link-wrap">
                    <strong>Instagram Reel Link</strong>
                    <a
                      href={submission.instagramReelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{submission.instagramReelUrl}</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              )}

              <div className="track-email-pill">
                <Mail size={14} aria-hidden="true" />
                <span>
                  {submission.confirmationEmailSent
                    ? 'Confirmation email sent to your registered email address.'
                    : 'Confirmation email not sent yet — keep this Tracking ID safe.'}
                </span>
              </div>

              <div className="track-timeline">
                <h3>Status Timeline</h3>
                <ul>
                  {timeline.map((entry, idx) => {
                    const entryMeta = getStatusMeta(entry.status)
                    return (
                      <li
                        key={`${entry.status}-${entry.updatedAt}-${idx}`}
                        className={idx === 0 ? 'is-latest' : ''}
                      >
                        <span className="track-timeline__dot" aria-hidden="true">
                          {idx === 0 ? (
                            <CheckCircle2 size={15} />
                          ) : (
                            <Clock size={14} />
                          )}
                        </span>
                        <div className="track-timeline__body">
                          <div className="track-timeline__top">
                            <strong>{entryMeta.label}</strong>
                            <span>{formatDateTime(entry.updatedAt)}</span>
                          </div>
                          {entry.note && <p>{entry.note}</p>}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
