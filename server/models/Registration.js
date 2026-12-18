import mongoose from 'mongoose'

const registrationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  district: { type: String, required: true, trim: true, maxlength: 100 },
  institution: { type: String, trim: true, maxlength: 160, default: '' },
  category: { type: String, required: true, enum: ['essay', 'poster', 'reels'] },
  driveLink: { type: String, trim: true, maxlength: 500, default: '' },
  consent: { type: Boolean, required: true, validate: v => v === true }
}, { timestamps: true })

export default mongoose.model('Registration', registrationSchema)
