import crypto from 'crypto'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Registration from '../models/Registration.js'
import {
  ALLOWED_CATEGORIES,
  ALLOWED_LANGUAGES,
  SUBMISSION_STATUSES,
} from '../config/competition.js'
import { getPrivateEssayDownloadUrl } from '../config/cloudinary.js'
import {
  sendRegistrationConfirmationEmail,
  sendStatusUpdateEmail,
} from '../services/emailService.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

function safeEqualString(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a || '')).digest()
  const hashB = crypto.createHash('sha256').update(String(b || '')).digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

function getConfiguredAdmins() {
  const admins = []

  const primaryUsername = String(
    process.env.ADMIN_USERNAME || process.env.ADMIN_EMAIL || ''
  ).trim()
  const primaryPassword = String(process.env.ADMIN_INITIAL_PASSWORD || '')
  if (primaryUsername && primaryPassword) {
    admins.push({ username: primaryUsername, password: primaryPassword })
  }

  const secondaryUsername = String(process.env.ADMIN_2_USERNAME || '').trim()
  const secondaryPassword = String(process.env.ADMIN_2_PASSWORD || '')
  if (secondaryUsername && secondaryPassword) {
    admins.push({ username: secondaryUsername, password: secondaryPassword })
  }

  return admins
}

router.post('/login', (req, res) => {
  const admins = getConfiguredAdmins()
  const jwtSecret = process.env.JWT_SECRET

  if (admins.length === 0 || !jwtSecret) {
    return res.status(500).json({
      message: 'Admin credentials or JWT secret are not configured on the server.',
    })
  }

  const rawUsername = String(req.body?.username || req.body?.email || '').trim()
  const username = rawUsername.toLowerCase()
  const password = String(req.body?.password || '')

  if (!username || !password) {
    return res.status(400).json({ message: 'Please enter both username and password.' })
  }

  let matchedAdmin = null
  for (const admin of admins) {
    const usernameMatches = safeEqualString(username, admin.username.toLowerCase())
    const passwordMatches = safeEqualString(password, admin.password)
    if (usernameMatches && passwordMatches) {
      matchedAdmin = admin
    }
  }

  if (!matchedAdmin) {
    return res.status(401).json({ message: 'Invalid username or password.' })
  }

  const token = jwt.sign(
    { role: 'admin', username: matchedAdmin.username, email: matchedAdmin.username },
    jwtSecret,
    { expiresIn: '12h' }
  )

  return res.json({
    token,
    admin: { username: matchedAdmin.username, email: matchedAdmin.username },
  })
})

router.get('/me', requireAdmin, (req, res) => {
  return res.json({ admin: req.admin })
})

router.get('/submissions', requireAdmin, async (req, res) => {
  try {
    const category = String(req.query.category || 'all').trim().toLowerCase()
    const language = String(req.query.language || 'all').trim().toLowerCase()
    const status = String(req.query.status || 'all').trim().toLowerCase()
    const search = String(req.query.search || '').trim()

    const filter = {}
    if (category !== 'all' && ALLOWED_CATEGORIES.includes(category)) {
      filter.category = category
    }
    if (language !== 'all' && ALLOWED_LANGUAGES.includes(language)) {
      filter.language = language
    }
    if (status !== 'all' && SUBMISSION_STATUSES.includes(status)) {
      if (status === 'submitted') {
        filter.$and = [
          {
            $or: [{ status: 'submitted' }, { status: { $exists: false } }],
          },
        ]
      } else {
        filter.status = status
      }
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(escaped, 'i')
      const searchOr = [
        { trackingId: regex },
        { name: regex },
        { email: regex },
        { phone: regex },
        { district: regex },
        { institution: regex },
        { topic: regex },
      ]
      if (filter.$and) {
        filter.$and.push({ $or: searchOr })
      } else {
        filter.$or = searchOr
      }
    }

    const [
      submissions,
      total,
      essayCount,
      reelsCount,
      tamilCount,
      englishCount,
      statusAgg,
    ] = await Promise.all([
      Registration.find(filter).sort({ createdAt: -1 }).lean(),
      Registration.countDocuments({}),
      Registration.countDocuments({ category: 'essay' }),
      Registration.countDocuments({ category: 'reels' }),
      Registration.countDocuments({ language: 'tamil' }),
      Registration.countDocuments({ language: 'english' }),
      Registration.aggregate([
        {
          $group: {
            _id: { $ifNull: ['$status', 'submitted'] },
            count: { $sum: 1 },
          },
        },
      ]),
    ])

    const statusCounts = Object.fromEntries(SUBMISSION_STATUSES.map((s) => [s, 0]))
    for (const row of statusAgg) {
      if (row._id && row._id in statusCounts) {
        statusCounts[row._id] = row.count
      }
    }

    return res.json({
      submissions,
      stats: {
        total,
        essayCount,
        reelsCount,
        tamilCount,
        englishCount,
        statusCounts,
        filteredCount: submissions.length,
      },
    })
  } catch (error) {
    console.error('Admin submissions fetch error:', error)
    return res.status(500).json({ message: 'Unable to load submissions.' })
  }
})

router.patch('/submissions/:id/status', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid submission ID.' })
    }

    const newStatus = String(req.body?.status || '').trim().toLowerCase()
    const note = String(req.body?.note || '').trim().slice(0, 400)
    const notifyParticipant = req.body?.notifyParticipant !== false

    if (!SUBMISSION_STATUSES.includes(newStatus)) {
      return res.status(400).json({ message: 'Please select a valid status.' })
    }

    const submission = await Registration.findById(id)
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found.' })
    }

    const previousStatus = submission.status || 'submitted'
    submission.status = newStatus
    submission.statusNote = note
    if (!Array.isArray(submission.statusHistory)) {
      submission.statusHistory = []
    }
    submission.statusHistory.push({
      status: newStatus,
      note,
      updatedAt: new Date(),
    })

    await submission.save()

    let emailResult = { sent: false, reason: 'Skipped by admin' }
    if (notifyParticipant) {
      emailResult = await sendStatusUpdateEmail(submission, previousStatus)
    }

    return res.json({
      submission,
      emailSent: emailResult.sent,
      emailReason: emailResult.reason || '',
    })
  } catch (error) {
    console.error('Admin status update error:', error)
    return res.status(500).json({ message: 'Unable to update submission status.' })
  }
})

router.post('/submissions/:id/resend-email', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid submission ID.' })
    }

    const submission = await Registration.findById(id)
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found.' })
    }

    const emailResult = await sendRegistrationConfirmationEmail(submission)
    if (emailResult.sent) {
      submission.confirmationEmailSent = true
      submission.confirmationEmailSentAt = new Date()
      await submission.save()
    }

    if (!emailResult.sent) {
      return res.status(502).json({
        message: emailResult.reason || 'Unable to send confirmation email. Check SMTP settings.',
      })
    }

    return res.json({
      message: `Confirmation email sent to ${submission.email}.`,
      submission,
    })
  } catch (error) {
    console.error('Admin resend email error:', error)
    return res.status(500).json({ message: 'Unable to resend confirmation email.' })
  }
})

router.get('/submissions/:id/download', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid submission ID.' })
    }

    const submission = await Registration.findById(id).lean()
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found.' })
    }

    if (!submission.essayFile?.url) {
      return res.status(404).json({ message: 'No Word document is attached to this submission.' })
    }

    let upstream = await fetch(submission.essayFile.url)
    if (!upstream.ok && submission.essayFile.publicId) {
      const signedUrl = getPrivateEssayDownloadUrl(submission.essayFile)
      upstream = await fetch(signedUrl)
    }

    if (!upstream.ok) {
      return res.status(502).json({
        message: 'Failed to retrieve the Word document from Cloudinary.',
      })
    }

    const fileBuffer = Buffer.from(await upstream.arrayBuffer())
    const rawFilename = (submission.essayFile.originalName || 'essay.docx').replace(
      /[\r\n"]/g,
      '_'
    )
    const asciiFilename = rawFilename.replace(/[^\x20-\x7E]/g, '_') || 'essay.docx'
    const contentType =
      submission.essayFile.mimeType || 'application/octet-stream'

    res.setHeader('Content-Type', contentType)
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodeURIComponent(rawFilename)}`
    )
    res.setHeader('Content-Length', String(fileBuffer.length))
    return res.send(fileBuffer)
  } catch (error) {
    console.error('Admin download error:', error)
    return res.status(500).json({ message: 'Unable to download the document.' })
  }
})

export default router
