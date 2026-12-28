export const COMPETITION_START_ISO = '2026-12-29T00:00:00+05:30'
export const COMPETITION_END_ISO = '2027-01-12T23:59:59.999+05:30'
export const COMPETITION_DATE_RANGE = 'December 29, 2026 – January 12, 2027'

export const COMPETITION_TOPICS = [
  'திருக்குர்ஆன் – மனித குலத்தின் வாழ்வியல் வழிகாட்டி.',
  'நவீன உலகின் சவால்களுக்குத் திருக்குர்ஆனின் தீர்வுகள்.',
  'மனித கண்ணியம், நீதி, சமத்துவம் திருக்குர்ஆன் பார்வையில்.',
  'திருக்குர்ஆனில் பெண்கள் சுதந்திரம், உரிமைகள், கடமைகள்.',
]

export const COMPETITION_TOPICS_EN = [
  'The Holy Quran – A Guide to the Way of Life for Humanity.',
  "The Quran's Solutions to the Challenges of the Modern World.",
  'Human Dignity, Justice, and Equality in the Perspective of the Quran.',
  "Women's Freedom, Rights, and Responsibilities in the Quran.",
]

export const ALL_COMPETITION_TOPICS = [
  ...COMPETITION_TOPICS,
  ...COMPETITION_TOPICS_EN,
]

export function isValidCompetitionTopic(value) {
  return ALL_COMPETITION_TOPICS.includes(String(value || '').trim())
}

export const ALLOWED_CATEGORIES = ['essay', 'reels']
export const ALLOWED_LANGUAGES = ['tamil', 'english']

export const SUBMISSION_STATUSES = [
  'submitted',
  'under_review',
  'shortlisted',
  'approved',
  'rejected',
]

export const STATUS_LABELS = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  approved: 'Verified / Approved',
  rejected: 'Needs Revision / Rejected',
}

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

export function getFileExtension(filename = '') {
  const normalized = String(filename).toLowerCase().trim()
  const dotIndex = normalized.lastIndexOf('.')
  return dotIndex >= 0 ? normalized.slice(dotIndex) : ''
}

export function hasValidWordSignature(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) return false

  if (ext === '.docx') {
    // ZIP container signature (PK\x03\x04)
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    )
  }

  if (ext === '.doc') {
    // OLE2 Compound File Binary signature (D0 CF 11 E0 A1 B1 1A E1)
    const ole2 = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
    return ole2.every((byte, idx) => buffer[idx] === byte)
  }

  return false
}

export function validateEssayUpload(file) {
  if (!file) {
    return 'Please upload your essay as a Microsoft Word document (.doc or .docx).'
  }

  const ext = getFileExtension(file.originalname)
  if (!ALLOWED_ESSAY_EXTENSIONS.includes(ext)) {
    return INVALID_ESSAY_FILE_MSG
  }

  const mime = (file.mimetype || '').toLowerCase().trim()
  if (
    mime &&
    !ALLOWED_ESSAY_MIME_TYPES.includes(mime) &&
    mime !== 'application/octet-stream'
  ) {
    return INVALID_ESSAY_FILE_MSG
  }

  if (!file.buffer || file.size === 0) {
    return 'The uploaded Word document appears to be empty.'
  }

  if (file.size > MAX_ESSAY_FILE_SIZE_BYTES) {
    return 'Word document must be 10 MB or smaller.'
  }

  if (!hasValidWordSignature(file.buffer, ext)) {
    return INVALID_ESSAY_FILE_MSG
  }

  return ''
}

export function isValidInstagramReelUrl(value) {
  const trimmed = String(value || '').trim()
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
