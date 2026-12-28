export const COMPETITION_START_ISO = '2026-12-29T00:00:00+05:30'
export const COMPETITION_END_ISO = '2027-01-12T23:59:59.999+05:30'
export const COMPETITION_START_LABEL = 'December 29, 2026'
export const COMPETITION_END_LABEL = 'January 12, 2027'
export const COMPETITION_DATE_RANGE = 'December 29, 2026 – January 12, 2027'
export const COMPETITION_DATE_RANGE_SHORT = 'Dec 29, 2026 – Jan 12, 2027'

export const COMPETITION_TOPICS = [
  {
    id: 'topic-1',
    number: '01',
    title: 'திருக்குர்ஆன் – மனித குலத்தின் வாழ்வியல் வழிகாட்டி.',
    titleEn: 'The Holy Quran – A Guide to the Way of Life for Humanity.',
  },
  {
    id: 'topic-2',
    number: '02',
    title: 'நவீன உலகின் சவால்களுக்குத் திருக்குர்ஆனின் தீர்வுகள்.',
    titleEn: "The Quran's Solutions to the Challenges of the Modern World.",
  },
  {
    id: 'topic-3',
    number: '03',
    title: 'மனித கண்ணியம், நீதி, சமத்துவம் திருக்குர்ஆன் பார்வையில்.',
    titleEn: 'Human Dignity, Justice, and Equality in the Perspective of the Quran.',
  },
  {
    id: 'topic-4',
    number: '04',
    title: 'திருக்குர்ஆனில் பெண்கள் சுதந்திரம், உரிமைகள், கடமைகள்.',
    titleEn: "Women's Freedom, Rights, and Responsibilities in the Quran.",
  },
]

export const COMPETITION_TOPIC_TITLES = COMPETITION_TOPICS.map((t) => t.title)

export const COMPETITION_TOPIC_TITLES_EN = COMPETITION_TOPICS.map((t) => t.titleEn)

export function getTopicText(topic, language = 'tamil') {
  if (!topic) return ''
  return language === 'english' ? topic.titleEn : topic.title
}

export function getTopicById(topicId) {
  return COMPETITION_TOPICS.find((t) => t.id === topicId) || null
}

export const COMPETITION_LANGUAGES = [
  { value: 'tamil', label: 'Tamil (தமிழ்)', badge: 'த' },
  { value: 'english', label: 'English', badge: 'EN' },
]

export const ALLOWED_ESSAY_EXTENSIONS = ['.doc', '.docx']
export const ALLOWED_ESSAY_MIME_TYPES = [
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
export const MAX_ESSAY_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB

export const INVALID_ESSAY_FILE_MSG =
  'Only Microsoft Word documents (.doc or .docx) are accepted. PDF, JPG, PNG, and other formats are not allowed.'

export const INVALID_INSTAGRAM_REEL_MSG =
  'Please enter a valid Instagram Reel link (e.g. https://www.instagram.com/reel/... or https://www.instagram.com/reels/...).'

export function getSubmissionWindowStatus(now = new Date()) {
  const start = new Date(COMPETITION_START_ISO).getTime()
  const end = new Date(COMPETITION_END_ISO).getTime()
  const current = now instanceof Date ? now.getTime() : new Date(now).getTime()

  if (current < start) return 'upcoming'
  if (current > end) return 'closed'
  return 'open'
}

export function validateEssayFile(file) {
  if (!file) {
    return 'Please upload your essay as a Microsoft Word document (.doc or .docx).'
  }

  const name = (file.name || '').toLowerCase().trim()
  const dotIndex = name.lastIndexOf('.')
  const ext = dotIndex >= 0 ? name.slice(dotIndex) : ''

  if (!ALLOWED_ESSAY_EXTENSIONS.includes(ext)) {
    return INVALID_ESSAY_FILE_MSG
  }

  const mime = (file.type || '').toLowerCase().trim()
  if (
    mime &&
    !ALLOWED_ESSAY_MIME_TYPES.includes(mime) &&
    mime !== 'application/octet-stream'
  ) {
    return INVALID_ESSAY_FILE_MSG
  }

  if (file.size === 0) {
    return 'The selected Word document appears to be empty.'
  }

  if (file.size > MAX_ESSAY_FILE_SIZE_BYTES) {
    return 'Word document must be 10 MB or smaller.'
  }

  return ''
}

export function isValidInstagramReelUrl(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return false

  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return false
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false

  const hostname = parsed.hostname.toLowerCase()
  const allowedHosts = ['instagram.com', 'www.instagram.com', 'm.instagram.com']
  if (!allowedHosts.includes(hostname)) return false

  const path = parsed.pathname
  const patterns = [
    /^\/reel\/[A-Za-z0-9_-]{5,}\/?$/,
    /^\/reels\/[A-Za-z0-9_-]{5,}\/?$/,
    /^\/share\/reel\/[A-Za-z0-9_-]{5,}\/?$/,
    /^\/[A-Za-z0-9._-]+\/reel\/[A-Za-z0-9_-]{5,}\/?$/,
  ]

  return patterns.some((pattern) => pattern.test(path))
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 KB'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatLanguageLabel(value) {
  if (value === 'tamil') return 'Tamil (தமிழ்)'
  if (value === 'english') return 'English'
  return value || '—'
}

export function formatCategoryLabel(value) {
  if (value === 'essay') return 'Essay Writing'
  if (value === 'reels') return 'Reels Making'
  return value || '—'
}

export const SUBMISSION_STATUS_OPTIONS = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'approved', label: 'Verified / Approved' },
  { value: 'rejected', label: 'Needs Revision / Rejected' },
]

export const SUBMISSION_STATUS_META = {
  submitted: {
    label: 'Submitted',
    description: 'Your entry has been received and logged.',
    className: 'status-badge--submitted',
  },
  under_review: {
    label: 'Under Review',
    description: 'Our evaluation team is currently reviewing your entry.',
    className: 'status-badge--under_review',
  },
  shortlisted: {
    label: 'Shortlisted',
    description: 'Congratulations! Your entry has been shortlisted.',
    className: 'status-badge--shortlisted',
  },
  approved: {
    label: 'Verified / Approved',
    description: 'Your entry passed verification and is approved for judging.',
    className: 'status-badge--approved',
  },
  rejected: {
    label: 'Needs Revision / Rejected',
    description: 'Please review the note from the organising team.',
    className: 'status-badge--rejected',
  },
}

export function getStatusMeta(status) {
  return (
    SUBMISSION_STATUS_META[status] || {
      label: status || 'Submitted',
      description: 'Your entry has been received.',
      className: 'status-badge--submitted',
    }
  )
}
