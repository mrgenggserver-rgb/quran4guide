import { Router } from 'express'
import Registration from '../models/Registration.js'

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidGoogleDriveUrl(value) {
  if (!value) return true

  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return false
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false
  if (parsed.hostname.toLowerCase() !== 'drive.google.com') return false

  const path = parsed.pathname
  const idParam = parsed.searchParams.get('id') || ''

  const isFileLink = /^\/file\/(?:u\/\d+\/)?d\/[A-Za-z0-9_-]{6,}(?:\/.*)?$/.test(path)
  const isFolderLink = /^\/drive\/(?:u\/\d+\/)?folders\/[A-Za-z0-9_-]{6,}(?:\/.*)?$/.test(path)
  const isIdQueryLink = /^\/(?:open|uc|folderview)\/?$/.test(path) && /^[A-Za-z0-9_-]{6,}$/.test(idParam)

  return isFileLink || isFolderLink || isIdQueryLink
}

router.post('/', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      district,
      institution = '',
      category,
      driveLink = '',
      consent
    } = req.body || {}

    if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Please enter your full name.' })
    if (!email || !emailPattern.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' })
    if (!phone || !/^[0-9+\-\s]{10,15}$/.test(phone)) return res.status(400).json({ message: 'Please enter a valid mobile number.' })
    if (!district?.trim()) return res.status(400).json({ message: 'Please enter your district.' })
    if (!['essay', 'poster', 'reels'].includes(category)) return res.status(400).json({ message: 'Please select a valid competition category.' })

    if (driveLink !== undefined && driveLink !== null && typeof driveLink !== 'string') {
      return res.status(400).json({ message: 'Please enter a valid Google Drive shareable link.' })
    }

    const normalizedDriveLink = typeof driveLink === 'string' ? driveLink.trim() : ''
    if (normalizedDriveLink && !isValidGoogleDriveUrl(normalizedDriveLink)) {
      return res.status(400).json({
        message: 'Please enter a valid Google Drive file or folder sharing link (e.g. https://drive.google.com/file/d/... or https://drive.google.com/drive/folders/...).'
      })
    }

    if (consent !== true) return res.status(400).json({ message: 'Please confirm the registration declaration.' })

    const registration = await Registration.create({
      name,
      email,
      phone,
      district,
      institution,
      category,
      driveLink: normalizedDriveLink,
      consent
    })
    return res.status(201).json({ message: 'Registration received successfully.', registrationId: registration._id })
  } catch (error) {
    console.error('Registration error:', error)
    return res.status(500).json({ message: 'Something went wrong while saving your registration.' })
  }
})

export default router
