import crypto from 'crypto'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import Registration from '../models/Registration.js'
import {
  ALLOWED_CATEGORIES,
  ALLOWED_LANGUAGES,
} from '../config/competition.js'
import { getPrivateEssayDownloadUrl } from '../config/cloudinary.js'
import { requireAdmin } from '../middleware/auth.js'

const router = Router()

function safeEqualString(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a || '')).digest()
  const hashB = crypto.createHash('sha256').update(String(b || '')).digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

router.post('/login', (req, res) => {
  const adminEmail = process.env.ADMIN_EMAIL
  const adminPassword = process.env.ADMIN_INITIAL_PASSWORD
  const jwtSecret = process.env.JWT_SECRET

  if (!adminEmail || !adminPassword || !jwtSecret) {
    return res.status(500).json({
      message: 'Admin credentials or JWT secret are not configured on the server.',
    })
  }

  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter both email and password.' })
  }

  const emailMatches = safeEqualString(email, adminEmail.trim().toLowerCase())
  const passwordMatches = safeEqualString(password, adminPassword)

  if (!emailMatches || !passwordMatches) {
    return res.status(401).json({ message: 'Invalid admin email or password.' })
  }

  const token = jwt.sign(
    { role: 'admin', email: adminEmail.trim().toLowerCase() },
    jwtSecret,
    { expiresIn: '12h' }
  )

  return res.json({
    token,
    admin: { email: adminEmail.trim().toLowerCase() },
  })
})

router.get('/me', requireAdmin, (req, res) => {
  return res.json({ admin: req.admin })
})

router.get('/submissions', requireAdmin, async (req, res) => {
  try {
    const category = String(req.query.category || 'all').trim().toLowerCase()
    const language = String(req.query.language || 'all').trim().toLowerCase()
    const search = String(req.query.search || '').trim()

    const filter = {}
    if (category !== 'all' && ALLOWED_CATEGORIES.includes(category)) {
      filter.category = category
    }
    if (language !== 'all' && ALLOWED_LANGUAGES.includes(language)) {
      filter.language = language
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(escaped, 'i')
      filter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { district: regex },
        { institution: regex },
        { topic: regex },
      ]
    }

    const [submissions, total, essayCount, reelsCount, tamilCount, englishCount] =
      await Promise.all([
        Registration.find(filter)
          .sort({ createdAt: -1 })
          .lean(),
        Registration.countDocuments({}),
        Registration.countDocuments({ category: 'essay' }),
        Registration.countDocuments({ category: 'reels' }),
        Registration.countDocuments({ language: 'tamil' }),
        Registration.countDocuments({ language: 'english' }),
      ])

    return res.json({
      submissions,
      stats: {
        total,
        essayCount,
        reelsCount,
        tamilCount,
        englishCount,
        filteredCount: submissions.length,
      },
    })
  } catch (error) {
    console.error('Admin submissions fetch error:', error)
    return res.status(500).json({ message: 'Unable to load submissions.' })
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
