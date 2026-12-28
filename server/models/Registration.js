import mongoose from 'mongoose'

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

const registrationSchema = new mongoose.Schema(
  {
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
    consent: { type: Boolean, required: true, validate: (v) => v === true },
  },
  { timestamps: true }
)

registrationSchema.index({ category: 1, language: 1, createdAt: -1 })

export default mongoose.model('Registration', registrationSchema)
