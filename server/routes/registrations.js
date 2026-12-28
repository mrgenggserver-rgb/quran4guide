import { Router } from 'express'
import multer from 'multer'
import Registration from '../models/Registration.js'
import {
  ALLOWED_CATEGORIES,
  ALLOWED_ESSAY_EXTENSIONS,
  ALLOWED_LANGUAGES,
  COMPETITION_DATE_RANGE,
  INVALID_ESSAY_FILE_MSG,
  INVALID_INSTAGRAM_REEL_MSG,
  MAX_ESSAY_FILE_SIZE_BYTES,
  getFileExtension,
  getSubmissionWindowStatus,
  isValidCompetitionTopic,
  isValidInstagramReelUrl,
  validateEssayUpload,
} from '../config/competition.js'
import {
  isCloudinaryConfigured,
  uploadEssayToCloudinary,
} from '../config/cloudinary.js'

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_ESSAY_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = getFileExtension(file.originalname)
    if (!ALLOWED_ESSAY_EXTENSIONS.includes(ext)) {
      const err = new Error(INVALID_ESSAY_FILE_MSG)
      err.code = 'INVALID_FILE_TYPE'
      return cb(err)
    }
    return cb(null, true)
  },
})

function handleEssayUpload(req, res, next) {
  upload.single('essayDocument')(req, res, (err) => {
    if (!err) return next()

    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Word document must be 10 MB or smaller.' })
    }
    if (err.code === 'INVALID_FILE_TYPE') {
      return res.status(400).json({ message: err.message })
    }
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: err.message || 'Unable to process uploaded file.' })
    }
    return res.status(400).json({ message: err.message || INVALID_ESSAY_FILE_MSG })
  })
}

router.post('/', handleEssayUpload, async (req, res) => {
  try {
    const windowStatus = getSubmissionWindowStatus()
    if (windowStatus === 'upcoming') {
      return res.status(403).json({
        message: `Submissions are not open yet. The submission period is ${COMPETITION_DATE_RANGE} (IST).`,
      })
    }
    if (windowStatus === 'closed') {
      return res.status(403).json({
        message: `The submission period (${COMPETITION_DATE_RANGE}) has closed.`,
      })
    }

    const body = req.body || {}
    const name = String(body.name || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const phone = String(body.phone || '').trim()
    const district = String(body.district || '').trim()
    const institution = String(body.institution || '').trim()
    const category = String(body.category || '').trim()
    const language = String(body.language || '').trim()
    const topic = String(body.topic || '').trim()
    const instagramReelUrl = String(body.instagramReelUrl || '').trim()
    const consent = body.consent === true || body.consent === 'true'

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Please enter your full name.' })
    }
    if (!email || !emailPattern.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' })
    }
    if (!phone || !/^[0-9+\-\s]{10,15}$/.test(phone)) {
      return res.status(400).json({ message: 'Please enter a valid mobile number.' })
    }
    if (!district) {
      return res.status(400).json({ message: 'Please enter your district.' })
    }
    if (!ALLOWED_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please select a valid competition category.' })
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
      return res.status(400).json({ message: 'Please select a valid language (Tamil or English).' })
    }
    if (!consent) {
      return res.status(400).json({ message: 'Please confirm the registration declaration.' })
    }

    let essayFile
    let validatedReelUrl = ''
    let validatedTopic = ''

    if (category === 'essay') {
      if (!topic || !isValidCompetitionTopic(topic)) {
        return res.status(400).json({ message: 'Please select one of the four Essay Writing topics.' })
      }
      validatedTopic = topic

      const fileError = validateEssayUpload(req.file)
      if (fileError) {
        return res.status(400).json({ message: fileError })
      }

      if (!isCloudinaryConfigured()) {
        return res.status(500).json({
          message: 'Document upload storage is not configured. Please contact the organisers.',
        })
      }

      essayFile = await uploadEssayToCloudinary(req.file)
    } else if (category === 'reels') {
      if (topic) {
        if (!isValidCompetitionTopic(topic)) {
          return res.status(400).json({ message: 'Please select a valid topic from the listed options.' })
        }
        validatedTopic = topic
      }

      if (!instagramReelUrl || !isValidInstagramReelUrl(instagramReelUrl)) {
        return res.status(400).json({ message: INVALID_INSTAGRAM_REEL_MSG })
      }
      validatedReelUrl = instagramReelUrl
    }

    const registration = await Registration.create({
      name,
      email,
      phone,
      district,
      institution,
      category,
      language,
      topic: validatedTopic,
      essayFile,
      instagramReelUrl: validatedReelUrl,
      consent,
    })

    return res.status(201).json({
      message: 'Registration and submission received successfully.',
      registrationId: registration._id,
    })
  } catch (error) {
    console.error('Registration error:', error)
    return res.status(500).json({
      message: 'Something went wrong while saving your submission. Please try again.',
    })
  }
})

export default router
