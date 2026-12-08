const jwt = require('jsonwebtoken');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'compyler-dev-secret-change-in-prod';
}

function signAuthToken(user) {
  return jwt.sign(
    {
      userId: user.userId,
      name: user.name,
      email: user.email || null,
      role: user.role || 'student',
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

/**
 * Attaches req.authUser and req.authUserId if a valid Bearer JWT is present.
 * Allows unauthenticated/demo requests to proceed seamlessly.
 */
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next();
  }

  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.authUser = decoded;
    req.authUserId = decoded.userId;
  } catch {
    // Ignore stale/invalid token on optional routes
  }
  return next();
}

/**
 * Requires a valid Bearer JWT.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required (missing Bearer token).' });
  }

  const token = header.slice(7).trim();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.authUser = decoded;
    req.authUserId = decoded.userId;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

module.exports = {
  signAuthToken,
  optionalAuth,
  requireAuth,
};
