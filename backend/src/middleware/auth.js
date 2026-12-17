import jwt from 'jsonwebtoken';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'arogyacare-hms-dev-secret';
}

export function createToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      fullName: user.fullName,
    },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: '8h' }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ message: 'Please sign in first.' });
  }

  try {
    req.user = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please sign in again.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission for this action.' });
    }
    return next();
  };
}
