import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

const sendAuth = (res, statusCode, user) => {
  const { id, name, email, role } = user;
  res
    .status(statusCode)
    .json({ success: true, token: generateToken(user), user: { id, name, email, role } });
};

// An unset code disables reviewer registration altogether.
const isValidInviteCode = (code) => {
  const expected = process.env.REVIEWER_INVITE_CODE;
  return Boolean(expected) && code === expected;
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, inviteCode } = req.body;

  // Checked first, so callers without the code learn nothing about existing emails.
  if (role === 'REVIEWER' && !isValidInviteCode(inviteCode)) {
    return res.status(403).json({ success: false, message: 'Invalid reviewer invite code' });
  }

  if (await User.exists({ email })) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({ name, email, password, role });
  sendAuth(res, 201, user);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  // One message for both cases, so the response does not reveal which emails exist.
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account is deactivated' });
  }

  sendAuth(res, 200, user);
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});
