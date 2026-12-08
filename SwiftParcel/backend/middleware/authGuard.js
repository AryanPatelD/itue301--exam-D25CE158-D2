import jwt from 'jsonwebtoken'

export default function authGuard(req, res, next) {
  const authorization = req.get('Authorization')
  const match = authorization?.match(/^Bearer\s+(.+)$/i)

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'A valid Bearer token is required.'
    })
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET)
    if (
      typeof payload !== 'object' ||
      typeof payload.id !== 'string' ||
      typeof payload.role !== 'string'
    ) {
      return res.status(401).json({
        success: false,
        message: 'The token payload is invalid.'
      })
    }

    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'The token is invalid or expired.'
    })
  }
}
