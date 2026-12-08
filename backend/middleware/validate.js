import { validationResult } from 'express-validator';

// Runs after the validator chains of a route and reports their failures.
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // Submitted values are left out so that passwords are never echoed back.
  const errors = result.array().map(({ path, msg }) => ({ field: path, message: msg }));
  res.status(400).json({ success: false, message: errors[0].message, errors });
};

export default validate;
