import jwt from 'jsonwebtoken'

export function requireAdmin(req, res, next) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    return res.status(500).json({ message: 'Admin authentication is not configured on the server.' })
  }

  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required. Please sign in as admin.' })
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    return res.status(401).json({ message: 'Authentication token is missing.' })
  }

  try {
    const payload = jwt.verify(token, secret)
    if (payload.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required.' })
    }
    const username = payload.username || payload.email
    req.admin = { username, email: payload.email || username }
    return next()
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid. Please sign in again.' })
  }
}
