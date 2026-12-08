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
 * Returns structured JSON { success: false, message } with no stack trace.
 */
export function globalErrorHandler(err, req, res, _next) {
  if (err.name === 'ValidationError') {
    const firstMessage = Object.values(err.errors || {})[0]?.message || 'Validation failed.';
    return res.status(400).json({
      success: false,
      message: firstMessage,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'identifier'} format.`,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}.`,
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
