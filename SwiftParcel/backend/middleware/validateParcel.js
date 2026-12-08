export default function validateParcel(req, res, next) {
  const { destinationCity, weightKg } = req.body ?? {}
  const serviceType = req.body?.serviceType ?? 'standard'
  const errors = []

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity must be a non-empty string.')
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    errors.push('weightKg must be a number.')
  }

  if (!['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be standard or express.')
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel data.',
      errors
    })
  }

  req.body.destinationCity = destinationCity.trim()
  req.body.serviceType = serviceType
  return next()
}
