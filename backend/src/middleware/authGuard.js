import jwt from 'jsonwebtoken';

/**
 * Verifies the Bearer JWT from the Authorization header,
 * attaches req.user = { id, role }, and returns 401 if missing, invalid, or expired.
 */
export function authGuard(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Bearer token missing.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Token is empty.',
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'swiftparcel_exam_secret_2026';
    const decoded = jwt.verify(token, secret);
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };
    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Session expired. Please sign in again.'
        : 'Invalid authentication token.';
    return res.status(401).json({
      success: false,
      message,
    });
  }
}
