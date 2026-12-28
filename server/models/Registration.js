import crypto from 'crypto'
import mongoose from 'mongoose'
import { SUBMISSION_STATUSES } from '../config/competition.js'

const TRACKING_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function generateTrackingId() {
  const bytes = crypto.randomBytes(6)
  let code = ''
  for (let i = 0; i < 6; i += 1) {
    code += TRACKING_ALPHABET[bytes[i] % TRACKING_ALPHABET.length]
  }
  return `QGL-2026-${code}`
}

const essayFileSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    originalName: { type: String, required: true, trim: true, maxlength: 260 },
    mimeType: { type: String, required: true, trim: true, maxlength: 160 },
    size: { type: Number, required: true, min: 1 },
    resourceType: { type: String, default: 'raw', trim: true },
  },
  { _id: false }
)

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true, enum: SUBMISSION_STATUSES },
    note: { type: String, trim: true, maxlength: 400, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
)

const registrationSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
      default: generateTrackingId,
    },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    district: { type: String, required: true, trim: true, maxlength: 100 },
    institution: { type: String, trim: true, maxlength: 160, default: '' },
    category: { type: String, required: true, enum: ['essay', 'reels'] },
    language: { type: String, required: true, enum: ['tamil', 'english'] },
    topic: { type: String, trim: true, maxlength: 300, default: '' },
    essayFile: { type: essayFileSchema, default: undefined },
    instagramReelUrl: { type: String, trim: true, maxlength: 500, default: '' },
    driveLink: { type: String, trim: true, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: SUBMISSION_STATUSES,
      default: 'submitted',
    },
    statusNote: { type: String, trim: true, maxlength: 400, default: '' },
    statusHistory: {
      type: [statusHistorySchema],
      default: () => [
        {
          status: 'submitted',
          note: 'Registration and submission received.',
          updatedAt: new Date(),
        },
      ],
    },
    confirmationEmailSent: { type: Boolean, default: false },
    confirmationEmailSentAt: { type: Date, default: null },
    consent: { type: Boolean, required: true, validate: (v) => v === true },
  },
  { timestamps: true }
)

registrationSchema.index({ category: 1, language: 1, status: 1, createdAt: -1 })
registrationSchema.index({ trackingId: 1, email: 1 })

export default mongoose.model('Registration', registrationSchema)
