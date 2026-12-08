/**
 * 404 Not Found handler for unknown routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Global Express error handler registered last.
 * Maps Mongoose ValidationError (400 + list of messages), duplicate key 11000 (409),
 * and CastError (400) to structured JSON with no stack trace.
 */
export function globalErrorHandler(err, _req, res, _next) {
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed.',
      errors,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format.`,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${field} is already registered.`,
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode >= 500
      ? 'Internal server error. Please try again later.'
      : err.message || 'Request failed.';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
