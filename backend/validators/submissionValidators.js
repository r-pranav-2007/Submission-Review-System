import { body, param, query } from 'express-validator';
import { SUBMISSION_STATUSES } from '../models/Submission.js';

const DECISIONS = ['APPROVED', 'REJECTED'];

const requiredText = (field, label, min, max) =>
  body(field)
    .isString()
    .withMessage(`${label} is required`)
    .bail()
    .trim()
    .notEmpty()
    .withMessage(`${label} is required`)
    .bail()
    .isLength({ min, max })
    .withMessage(`${label} must be ${min} to ${max} characters`);

// Used for both creating and resubmitting.
export const contentRules = [
  requiredText('title', 'Title', 3, 120),
  requiredText('description', 'Description', 10, 5000),
  body('category')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Category must be a string')
    .bail()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Category must be at most 50 characters'),
];

export const reviewRules = [
  // The attempt number the reviewer was looking at (resubmissionCount + 1).
  body('version')
    .optional()
    .custom((value) => Number.isInteger(value) && value >= 1)
    .withMessage('Version must be an integer of at least 1'),
  body('decision')
    .isString()
    .withMessage('Decision is required')
    .bail()
    .isIn(DECISIONS)
    .withMessage(`Decision must be one of: ${DECISIONS.join(', ')}`),
  body('comment')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Comment must be a string')
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must be at most 1000 characters'),
  body('comment')
    .if(body('decision').equals('REJECTED'))
    .isString()
    .withMessage('A comment is required when rejecting')
    .bail()
    .isLength({ min: 3 })
    .withMessage('A comment of at least 3 characters is required when rejecting'),
];

export const idRules = [param('id').isMongoId().withMessage('Invalid submission id')];

export const statusFilterRules = [
  query('status')
    .optional()
    .isString()
    .withMessage('Status must be a single value')
    .bail()
    .isIn(SUBMISSION_STATUSES)
    .withMessage(`Status must be one of: ${SUBMISSION_STATUSES.join(', ')}`),
];
