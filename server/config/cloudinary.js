import crypto from 'crypto'
import { v2 as cloudinary } from 'cloudinary'
import { getFileExtension } from './competition.js'

let configured = false

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  )
}

export function getCloudinary() {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary storage is not configured on the server.')
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    })
    configured = true
  }

  return cloudinary
}

function buildSafeBaseName(originalName = 'essay') {
  const withoutExt = String(originalName).replace(/\.[^/.]+$/, '')
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return cleaned || 'essay'
}

export function uploadEssayToCloudinary(file) {
  const client = getCloudinary()
  const ext = getFileExtension(file.originalname) || '.docx'
  const baseName = buildSafeBaseName(file.originalname)
  const unique = crypto.randomBytes(6).toString('hex')
  const publicId = `${Date.now()}-${unique}-${baseName}${ext}`

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      {
        folder: 'quran4guide/essays',
        public_id: publicId,
        resource_type: 'raw',
        use_filename: false,
        unique_filename: false,
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error)
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          originalName: file.originalname,
          mimeType:
            file.mimetype ||
            (ext === '.doc'
              ? 'application/msword'
              : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
          size: file.size || result.bytes || 0,
          resourceType: 'raw',
        })
      }
    )

    stream.end(file.buffer)
  })
}

export function getPrivateEssayDownloadUrl(essayFile) {
  const client = getCloudinary()
  const ext = getFileExtension(essayFile.originalName).replace(/^\./, '')
  return client.utils.private_download_url(essayFile.publicId, ext || '', {
    resource_type: essayFile.resourceType || 'raw',
    attachment: true,
    expires_at: Math.floor(Date.now() / 1000) + 300,
  })
}
