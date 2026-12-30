import React, { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  Calendar,
  Clapperboard,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Instagram,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { IslamicPattern } from './IslamicPattern.jsx'
import ThemedSelect from './ThemedSelect.jsx'
import {
  COMPETITION_DATE_RANGE,
  COMPETITION_LANGUAGES,
  SUBMISSION_STATUS_OPTIONS,
  formatCategoryLabel,
  formatFileSize,
  formatLanguageLabel,
  getStatusMeta,
} from '../config/competitionConfig.js'

const TOKEN_STORAGE_KEY = 'q4g_admin_token'

const ADMIN_CATEGORY_FILTER_OPTIONS = [
  { value: 'all', label: 'All Competitions' },
  { value: 'essay', label: 'Essay Writing' },
  { value: 'reels', label: 'Reels Making' },
]

const ADMIN_LANGUAGE_FILTER_OPTIONS = [
  { value: 'all', label: 'All Languages' },
  ...COMPETITION_LANGUAGES.map((lang) => ({
    value: lang.value,
    label: lang.label,
    badge: lang.badge,
  })),
]

const ADMIN_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  ...SUBMISSION_STATUS_OPTIONS,
]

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

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '')
  const [adminUsername, setAdminUsername] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(Boolean(sessionStorage.getItem(TOKEN_STORAGE_KEY)))

  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [categoryFilter, setCategoryFilter] = useState('all')
  const [languageFilter, setLanguageFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [submissions, setSubmissions] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    essayCount: 0,
    reelsCount: 0,
    tamilCount: 0,
    englishCount: 0,
    statusCounts: {},
    filteredCount: 0,
  })
  const [loadingList, setLoadingList] = useState(false)
  const [listError, setListError] = useState('')
  const [toast, setToast] = useState('')
  const [downloadingId, setDownloadingId] = useState('')
  const [resendingId, setResendingId] = useState('')

  const [statusEditor, setStatusEditor] = useState(null)
  const [savingStatus, setSavingStatus] = useState(false)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 4000)
  }

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken('')
    setAdminUsername('')
    setSubmissions([])
    setListError('')
  }, [])

  useEffect(() => {
    if (!token) {
      setCheckingAuth(false)
      return
    }

    let cancelled = false
    setCheckingAuth(true)
    fetch(`${getApiBase()}/api/admin/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Unauthorized')
        const data = await res.json()
        if (!cancelled) {
          setAdminUsername(data.admin?.username || data.admin?.email || '')
        }
      })
      .catch(() => {
        if (!cancelled) handleLogout()
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false)
      })

    return () => {
      cancelled = true
    }
  }, [token, handleLogout])

  const fetchSubmissions = useCallback(async () => {
    if (!token) return
    setLoadingList(true)
    setListError('')

    try {
      const params = new URLSearchParams()
      if (categoryFilter !== 'all') params.set('category', categoryFilter)
      if (languageFilter !== 'all') params.set('language', languageFilter)
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (searchQuery.trim()) params.set('search', searchQuery.trim())

      const res = await fetch(
        `${getApiBase()}/api/admin/submissions?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (res.status === 401 || res.status === 403) {
        handleLogout()
        return
      }

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Unable to load submissions.')
      }

      setSubmissions(Array.isArray(data.submissions) ? data.submissions : [])
      if (data.stats) setStats(data.stats)
    } catch (err) {
      setListError(
        err.message === 'Failed to fetch'
          ? 'Could not reach the backend API. Make sure the server is running.'
          : err.message
      )
    } finally {
      setLoadingList(false)
    }
  }, [token, categoryFilter, languageFilter, statusFilter, searchQuery, handleLogout])

  useEffect(() => {
    if (!token || checkingAuth) return
    const timer = setTimeout(fetchSubmissions, searchQuery ? 250 : 0)
    return () => clearTimeout(timer)
  }, [token, checkingAuth, fetchSubmissions, searchQuery])

  const handleLoginSubmit = async (event) => {
    event.preventDefault()
    setLoginError('')
    setLoggingIn(true)

    try {
      const res = await fetch(`${getApiBase()}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginForm.username.trim(),
          password: loginForm.password,
        }),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Invalid credentials.')
      }

      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token)
      setToken(data.token)
      setAdminUsername(data.admin?.username || data.admin?.email || loginForm.username.trim())
      setLoginForm({ username: '', password: '' })
    } catch (err) {
      setLoginError(
        err.message === 'Failed to fetch'
          ? 'Could not connect to the backend API. Please start the server and try again.'
          : err.message
      )
    } finally {
      setLoggingIn(false)
    }
  }

  const handleDownload = async (submission) => {
    if (!submission?._id || !submission.essayFile) return
    setDownloadingId(submission._id)
    setListError('')

    try {
      const res = await fetch(
        `${getApiBase()}/api/admin/submissions/${submission._id}/download`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (res.status === 401 || res.status === 403) {
        handleLogout()
        return
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || 'Unable to download Word document.')
      }

      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = submission.essayFile.originalName || 'essay.docx'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setListError(err.message || 'Download failed. Please try again.')
    } finally {
      setDownloadingId('')
    }
  }

  const openStatusEditor = (submission) => {
    setStatusEditor({
      submission,
      status: submission.status || 'submitted',
      note: submission.statusNote || '',
      notifyParticipant: true,
    })
  }

  const handleSaveStatus = async (event) => {
    event.preventDefault()
    if (!statusEditor) return
    setSavingStatus(true)
    setListError('')

    try {
      const res = await fetch(
        `${getApiBase()}/api/admin/submissions/${statusEditor.submission._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: statusEditor.status,
            note: statusEditor.note.trim(),
            notifyParticipant: statusEditor.notifyParticipant,
          }),
        }
      )

      if (res.status === 401 || res.status === 403) {
        handleLogout()
        return
      }

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Unable to update status.')
      }

      setStatusEditor(null)
      await fetchSubmissions()
      showToast(
        data.emailSent
          ? 'Status updated and email notification sent to participant.'
          : statusEditor.notifyParticipant
          ? `Status updated (email not sent: ${data.emailReason || 'SMTP not configured'}).`
          : 'Status updated successfully.'
      )
    } catch (err) {
      setListError(err.message || 'Unable to update status.')
    } finally {
      setSavingStatus(false)
    }
  }

  const handleResendEmail = async (submission) => {
    if (!submission?._id) return
    setResendingId(submission._id)
    setListError('')

    try {
      const res = await fetch(
        `${getApiBase()}/api/admin/submissions/${submission._id}/resend-email`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (res.status === 401 || res.status === 403) {
        handleLogout()
        return
      }

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Unable to resend email.')
      }

      await fetchSubmissions()
      showToast(data.message || 'Confirmation email resent.')
    } catch (err) {
      setListError(err.message || 'Unable to resend confirmation email.')
    } finally {
      setResendingId('')
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="container admin-header__inner">
          <a href="/" className="admin-brand">
            <img
              src="/images/new%20logo.jpeg"
              alt="Quran – Guide for Life Logo"
              className="admin-brand__logo"
            />
            <div>
              <strong>Quran – Guide for Life</strong>
              <span>Admin Submissions Portal</span>
            </div>
          </a>

          <div className="admin-header__actions">
            <a href="/track" className="btn admin-btn-ghost">
              <Search size={15} />
              <span>Track Page</span>
            </a>
            <a href="/" className="btn admin-btn-ghost">
              <ArrowLeft size={16} />
              <span>Campaign Site</span>
            </a>
            {token && (
              <button
                type="button"
                className="btn admin-btn-outline"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="admin-main">
        {!token || checkingAuth ? (
          <section className="admin-login-wrap">
            <IslamicPattern id="admin-girih" stroke="#D6A52B" opacity={0.05} />
            <div className="admin-login-card">
              <div className="admin-login-card__icon" aria-hidden="true">
                <ShieldCheck size={28} />
              </div>
              <span className="section-kicker">Protected Access</span>
              <h1>Admin Sign In</h1>
              <p className="admin-login-card__sub">
                Sign in to view Essay Writing &amp; Reels Making submissions,
                download Word documents, update statuses, and send email
                notifications.
              </p>

              {checkingAuth ? (
                <div className="admin-loading">Verifying session...</div>
              ) : (
                <form onSubmit={handleLoginSubmit} className="admin-login-form">
                  <div className="form-field">
                    <label htmlFor="admin-username">Username</label>
                    <input
                      id="admin-username"
                      type="text"
                      value={loginForm.username}
                      onChange={(e) =>
                        setLoginForm((prev) => ({ ...prev, username: e.target.value }))
                      }
                      placeholder="Enter username"
                      autoComplete="username"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="admin-password">Password</label>
                    <input
                      id="admin-password"
                      type="password"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      placeholder="Enter admin password"
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  {loginError && (
                    <div className="form-status form-status--error" role="alert">
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-submit"
                    disabled={loggingIn}
                  >
                    <Lock size={16} />
                    <span>{loggingIn ? 'Signing in...' : 'Sign In to Admin Panel'}</span>
                  </button>
                </form>
              )}
            </div>
          </section>
        ) : (
          <div className="container admin-dashboard">
            <div className="admin-dashboard__top">
              <div>
                <span className="section-kicker">Submissions Management</span>
                <h1 className="admin-dashboard__title">Competition Entries</h1>
                <p className="admin-dashboard__meta">
                  <Calendar size={14} aria-hidden="true" />
                  <span>{COMPETITION_DATE_RANGE}</span>
                  {adminUsername && <span className="admin-dot">•</span>}
                  {adminUsername && <span>Signed in as {adminUsername}</span>}
                </p>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={fetchSubmissions}
                disabled={loadingList}
              >
                <RefreshCw size={16} className={loadingList ? 'spin' : ''} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <div className="admin-stat-card__icon">
                  <Users size={20} />
                </div>
                <div>
                  <span>Total Submissions</span>
                  <strong>{stats.total}</strong>
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-card__icon">
                  <FileText size={20} />
                </div>
                <div>
                  <span>Essay Writing</span>
                  <strong>{stats.essayCount}</strong>
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-card__icon">
                  <Clapperboard size={20} />
                </div>
                <div>
                  <span>Reels Making</span>
                  <strong>{stats.reelsCount}</strong>
                </div>
              </div>
              <div className="admin-stat-card">
                <div className="admin-stat-card__icon admin-stat-card__icon--gold">
                  <span>த / E</span>
                </div>
                <div>
                  <span>Tamil / English</span>
                  <strong>
                    {stats.tamilCount} / {stats.englishCount}
                  </strong>
                </div>
              </div>
            </div>

            <div className="admin-filters-bar">
              <div className="admin-filter-group">
                <Filter size={16} aria-hidden="true" />
                <ThemedSelect
                  name="categoryFilter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  options={ADMIN_CATEGORY_FILTER_OPTIONS}
                  ariaLabel="Filter by competition"
                  variant="compact"
                />
              </div>

              <div className="admin-filter-group">
                <ThemedSelect
                  name="languageFilter"
                  value={languageFilter}
                  onChange={(e) => setLanguageFilter(e.target.value)}
                  options={ADMIN_LANGUAGE_FILTER_OPTIONS}
                  ariaLabel="Filter by language"
                  variant="compact"
                />
              </div>

              <div className="admin-filter-group">
                <ThemedSelect
                  name="statusFilter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  options={ADMIN_STATUS_FILTER_OPTIONS}
                  ariaLabel="Filter by status"
                  variant="compact"
                />
              </div>

              <div className="admin-search-wrap">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search tracking ID, name, email, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search submissions"
                />
              </div>

              <span className="admin-results-count">
                Showing {submissions.length} of {stats.total}
              </span>
            </div>

            {toast && (
              <div className="form-status form-status--success" role="status">
                {toast}
              </div>
            )}

            {listError && (
              <div className="form-status form-status--error" role="alert">
                {listError}
              </div>
            )}

            <div className="admin-table-card">
              {loadingList && submissions.length === 0 ? (
                <div className="admin-empty-state">Loading submissions...</div>
              ) : submissions.length === 0 ? (
                <div className="admin-empty-state">
                  <FileText size={32} aria-hidden="true" />
                  <h3>No submissions found</h3>
                  <p>
                    No entries match the current competition, language, or
                    status filters.
                  </p>
                </div>
              ) : (
                <>
                  <div className="admin-table-scroll">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Participant / ID</th>
                          <th>Competition</th>
                          <th>Language</th>
                          <th>Status</th>
                          <th>Selected Topic</th>
                          <th>Submission File / Link</th>
                          <th>Email</th>
                        </tr>
                      </thead>
                      <tbody>
                        {submissions.map((item) => {
                          const statusMeta = getStatusMeta(item.status)
                          return (
                            <tr key={item._id}>
                              <td>
                                <div className="admin-participant">
                                  {item.trackingId && (
                                    <code className="admin-tracking-code">
                                      {item.trackingId}
                                    </code>
                                  )}
                                  <strong>{item.name}</strong>
                                  <span>{item.email}</span>
                                  <span>
                                    {item.phone} • {item.district}
                                  </span>
                                  {item.institution && (
                                    <span className="admin-muted">
                                      {item.institution}
                                    </span>
                                  )}
                                  <span className="admin-muted">
                                    {formatDateTime(item.createdAt)}
                                  </span>
                                </div>
                              </td>
                              <td>
                                <span
                                  className={`admin-badge admin-badge--${item.category}`}
                                >
                                  {formatCategoryLabel(item.category)}
                                </span>
                              </td>
                              <td>
                                <span className="admin-badge admin-badge--lang">
                                  {formatLanguageLabel(item.language)}
                                </span>
                              </td>
                              <td>
                                <div className="admin-status-cell">
                                  <span
                                    className={`status-badge ${statusMeta.className}`}
                                  >
                                    {statusMeta.label}
                                  </span>
                                  <button
                                    type="button"
                                    className="admin-text-btn"
                                    onClick={() => openStatusEditor(item)}
                                  >
                                    Update Status
                                  </button>
                                </div>
                              </td>
                              <td>
                                <p className="admin-topic-cell" lang="ta">
                                  {item.topic || '—'}
                                </p>
                              </td>
                              <td>
                                {item.category === 'essay' && item.essayFile ? (
                                  <div className="admin-file-cell">
                                    <button
                                      type="button"
                                      className="btn admin-download-btn"
                                      onClick={() => handleDownload(item)}
                                      disabled={downloadingId === item._id}
                                    >
                                      <Download size={15} />
                                      <span>
                                        {downloadingId === item._id
                                          ? 'Downloading...'
                                          : 'Download Word'}
                                      </span>
                                    </button>
                                    <small title={item.essayFile.originalName}>
                                      {item.essayFile.originalName} (
                                      {formatFileSize(item.essayFile.size)})
                                    </small>
                                  </div>
                                ) : item.instagramReelUrl ? (
                                  <a
                                    href={item.instagramReelUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn admin-reel-link"
                                  >
                                    <Instagram size={15} />
                                    <span>View Reel</span>
                                    <ExternalLink size={13} />
                                  </a>
                                ) : item.driveLink ? (
                                  <a
                                    href={item.driveLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn admin-reel-link"
                                  >
                                    <ExternalLink size={14} />
                                    <span>Legacy Drive Link</span>
                                  </a>
                                ) : (
                                  <span className="admin-muted">—</span>
                                )}
                              </td>
                              <td>
                                <div className="admin-email-cell">
                                  <span
                                    className={`admin-email-state ${
                                      item.confirmationEmailSent
                                        ? 'is-sent'
                                        : 'is-pending'
                                    }`}
                                  >
                                    <Mail size={13} />
                                    <span>
                                      {item.confirmationEmailSent
                                        ? 'Sent'
                                        : 'Not sent'}
                                    </span>
                                  </span>
                                  <button
                                    type="button"
                                    className="admin-text-btn"
                                    onClick={() => handleResendEmail(item)}
                                    disabled={resendingId === item._id}
                                  >
                                    <Send size={12} />
                                    <span>
                                      {resendingId === item._id
                                        ? 'Sending...'
                                        : 'Resend'}
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="admin-mobile-cards">
                    {submissions.map((item) => {
                      const statusMeta = getStatusMeta(item.status)
                      return (
                        <article className="admin-entry-card" key={item._id}>
                          <div className="admin-entry-card__head">
                            <div>
                              {item.trackingId && (
                                <code className="admin-tracking-code">
                                  {item.trackingId}
                                </code>
                              )}
                              <strong>{item.name}</strong>
                              <span>{item.district}</span>
                            </div>
                            <span
                              className={`admin-badge admin-badge--${item.category}`}
                            >
                              {formatCategoryLabel(item.category)}
                            </span>
                          </div>

                          <div className="admin-entry-card__meta">
                            <span className={`status-badge ${statusMeta.className}`}>
                              {statusMeta.label}
                            </span>
                            <span className="admin-badge admin-badge--lang">
                              {formatLanguageLabel(item.language)}
                            </span>
                          </div>

                          <p className="admin-entry-card__contact">
                            {item.email} • {item.phone}
                            {item.institution ? ` • ${item.institution}` : ''}
                            {' • '}
                            {formatDateTime(item.createdAt)}
                          </p>

                          {item.topic && (
                            <p className="admin-entry-card__topic" lang="ta">
                              {item.topic}
                            </p>
                          )}

                          <div className="admin-entry-card__action">
                            {item.category === 'essay' && item.essayFile ? (
                              <button
                                type="button"
                                className="btn admin-download-btn"
                                onClick={() => handleDownload(item)}
                                disabled={downloadingId === item._id}
                              >
                                <Download size={15} />
                                <span>
                                  {downloadingId === item._id
                                    ? 'Downloading...'
                                    : `Download ${item.essayFile.originalName}`}
                                </span>
                              </button>
                            ) : item.instagramReelUrl ? (
                              <a
                                href={item.instagramReelUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn admin-reel-link"
                              >
                                <Instagram size={15} />
                                <span>Open Instagram Reel</span>
                                <ExternalLink size={13} />
                              </a>
                            ) : null}

                            <div className="admin-entry-card__row-btns">
                              <button
                                type="button"
                                className="btn admin-btn-subtle"
                                onClick={() => openStatusEditor(item)}
                              >
                                Update Status
                              </button>
                              <button
                                type="button"
                                className="btn admin-btn-subtle"
                                onClick={() => handleResendEmail(item)}
                                disabled={resendingId === item._id}
                              >
                                <Send size={14} />
                                <span>
                                  {resendingId === item._id
                                    ? 'Sending...'
                                    : 'Resend Email'}
                                </span>
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {statusEditor && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-modal-title"
          onClick={() => !savingStatus && setStatusEditor(null)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal__head">
              <div>
                <span className="section-kicker">Update Status</span>
                <h2 id="status-modal-title">
                  {statusEditor.submission.name}
                </h2>
                {statusEditor.submission.trackingId && (
                  <code className="admin-tracking-code">
                    {statusEditor.submission.trackingId}
                  </code>
                )}
              </div>
              <button
                type="button"
                className="file-upload-clear"
                onClick={() => !savingStatus && setStatusEditor(null)}
                aria-label="Close status dialog"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveStatus} className="admin-modal__form">
              <div className="form-field">
                <label htmlFor="modal-status-select">New Status</label>
                <ThemedSelect
                  id="modal-status-select"
                  name="status"
                  value={statusEditor.status}
                  onChange={(e) =>
                    setStatusEditor((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  options={SUBMISSION_STATUS_OPTIONS}
                />
              </div>

              <div className="form-field">
                <label htmlFor="modal-status-note">
                  Reviewer Note <span className="field-optional">(Optional)</span>
                </label>
                <textarea
                  id="modal-status-note"
                  rows={3}
                  maxLength={400}
                  value={statusEditor.note}
                  onChange={(e) =>
                    setStatusEditor((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="Optional message shown on the Track Status page and email..."
                />
              </div>

              <label className="consent-field" htmlFor="modal-notify-checkbox">
                <input
                  id="modal-notify-checkbox"
                  type="checkbox"
                  checked={statusEditor.notifyParticipant}
                  onChange={(e) =>
                    setStatusEditor((prev) => ({
                      ...prev,
                      notifyParticipant: e.target.checked,
                    }))
                  }
                />
                <span>
                  Send status update email to{' '}
                  <strong>{statusEditor.submission.email}</strong>
                </span>
              </label>

              <div className="admin-modal__actions">
                <button
                  type="button"
                  className="btn admin-btn-subtle"
                  onClick={() => setStatusEditor(null)}
                  disabled={savingStatus}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingStatus}
                >
                  <span>{savingStatus ? 'Saving...' : 'Save Status'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
