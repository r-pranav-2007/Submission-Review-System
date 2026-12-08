import rateLimit from 'express-rate-limit';

// Each call returns its own counter: 20 requests per 15 minutes per IP.
export const authLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts, please try again later' },
    skip: () => process.env.NODE_ENV === 'test',
  });
