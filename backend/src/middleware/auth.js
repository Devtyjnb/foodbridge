import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function requireAuth(req, res, next) {
  let payload;

  try {
    payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Please log in' });
  }

  const user = await User.findById(payload.sub);

  if (!user || user.accountStatus !== 'active') {
    return res.status(401).json({ message: 'Account is not available' });
  }

  req.user = user;
  next();
}

// Used from Phase 4, for example requireRole('donor')
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have access to this' });
  }
  next();
};