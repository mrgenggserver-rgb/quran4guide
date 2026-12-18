import { Router } from 'express'
import Registration from '../models/Registration.js'

const router = Router()
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, district, institution = '', category, consent } = req.body || {}
    if (!name || name.trim().length < 2) return res.status(400).json({ message: 'Please enter your full name.' })
    if (!email || !emailPattern.test(email)) return res.status(400).json({ message: 'Please enter a valid email address.' })
    if (!phone || !/^[0-9+\-\s]{10,15}$/.test(phone)) return res.status(400).json({ message: 'Please enter a valid mobile number.' })
    if (!district?.trim()) return res.status(400).json({ message: 'Please enter your district.' })
    if (!['essay', 'poster', 'reels'].includes(category)) return res.status(400).json({ message: 'Please select a valid competition category.' })
    if (consent !== true) return res.status(400).json({ message: 'Please confirm the registration declaration.' })

    const registration = await Registration.create({ name, email, phone, district, institution, category, consent })
    return res.status(201).json({ message: 'Registration received successfully.', registrationId: registration._id })
  } catch (error) {
    console.error('Registration error:', error)
    return res.status(500).json({ message: 'Something went wrong while saving your registration.' })
  }
})

export default router
