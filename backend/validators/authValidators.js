import { body } from 'express-validator';
import { ROLES } from '../models/User.js';

// Lowercase the address but keep dots and "+tags", so it is stored as typed.
const EMAIL_OPTIONS = {
  gmail_remove_dots: false,
  gmail_remove_subaddress: false,
  gmail_convert_googlemaildotcom: false,
  outlookdotcom_remove_subaddress: false,
  yahoo_remove_subaddress: false,
  icloud_remove_subaddress: false,
};

// The isString checks stop arrays and objects from reaching the database.
const email = () =>
  body('email')
    .isString()
    .withMessage('A valid email is required')
    .bail()
    .trim()
    .isEmail()
    .withMessage('A valid email is required')
    .bail()
    .normalizeEmail(EMAIL_OPTIONS);

export const registerRules = [
  body('name')
    .isString()
    .withMessage('Name is required')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .bail()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be 2 to 50 characters'),
  email(),
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .isString()
    .withMessage('Role is required')
    .bail()
    .isIn(ROLES)
    .withMessage(`Role must be one of: ${ROLES.join(', ')}`),
  body('inviteCode').optional().isString().withMessage('Invite code must be a string'),
];

export const loginRules = [
  email(),
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .notEmpty()
    .withMessage('Password is required'),
];
