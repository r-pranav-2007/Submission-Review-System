import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

const unauthorized = (res, message) => res.status(401).json({ success: false, message });

export const protect = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return unauthorized(res, 'Not authorized, no token');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return unauthorized(res, 'Not authorized, token invalid or expired');
  }

  // The role is read from the database, never from the token, so that role
  // changes and deactivation take effect immediately.
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    return unauthorized(res, 'Not authorized, user not found or deactivated');
  }

  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
});
