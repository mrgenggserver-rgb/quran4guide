import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import registrationRoutes from './routes/registrations.js'
import adminRoutes from './routes/admin.js'
import {
  COMPETITION_DATE_RANGE,
  COMPETITION_END_ISO,
  COMPETITION_START_ISO,
  getSubmissionWindowStatus,
} from './config/competition.js'

dotenv.config()
const app = express()
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

app.use(
  cors({
    origin: allowedOrigins,
    exposedHeaders: ['Content-Disposition'],
  })
)
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', (_req, res) =>
  res.json({
    status: 'ok',
    service: 'Quran – Guide for Life API',
    competitionPeriod: {
      start: COMPETITION_START_ISO,
      end: COMPETITION_END_ISO,
      label: COMPETITION_DATE_RANGE,
      status: getSubmissionWindowStatus(),
    },
  })
)

app.use('/api/registrations', registrationRoutes)
app.use('/api/admin', adminRoutes)

const port = process.env.PORT || 5000
if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is missing. Copy .env.example to .env and configure MongoDB.')
  process.exit(1)
}
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
    app.listen(port, '0.0.0.0', () => console.log(`API running on port ${port}`))
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
