export default function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  let statusCode = error.statusCode || error.status || 500
  let message = error.message || 'Internal server error.'
  let errors

  if (error.code === 11000) {
    statusCode = 409
    message = 'A record with the supplied unique value already exists.'
  } else if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation failed.'
    errors = Object.values(error.errors).map(
      (validationError) => validationError.message
    )
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = 'A supplied identifier or value is invalid.'
  } else if (error.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Request body contains invalid JSON.'
  }

  if (statusCode < 400 || statusCode > 599) {
    statusCode = 500
  }

  if (statusCode === 500) {
    console.error(error)
    message = 'Internal server error.'
  }

  const response = {
    success: false,
    message
  }
  if (errors) {
    response.errors = errors
  }

  return res.status(statusCode).json(response)
}
