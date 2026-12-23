import { AUDIT_ACTIONS } from '../models/AuditLog.js';
import { MAX_RESUBMISSIONS, SUBMISSION_STATUSES } from '../models/Submission.js';
import { ROLES } from '../models/User.js';

// OpenAPI 3.0 description of the API, served at /api/docs and /api/docs.json.
// Error messages are copied from the code, so update this file when they change.

const PRODUCTION = { url: 'https://submission-review-backend.onrender.com', description: 'Live (Render)' };
const LOCAL = { url: 'http://localhost:5000', description: 'Local development' };

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema, rest) => ({ 'application/json': { schema, ...rest } });

// One status code with one or more named example bodies.
const response = (description, schema, examples) => ({
  description,
  content: json(schema, {
    examples: Object.fromEntries(
      Object.entries(examples).map(([name, value]) => [name, { summary: name, value }])
    ),
  }),
});

const error = (description, ...messages) =>
  response(
    description,
    ref('ErrorResponse'),
    Object.fromEntries(messages.map((message) => [message, { success: false, message }]))
  );

// Validation failures also list every failing field.
const invalid = (examples, ...otherMessages) =>
  response('Validation or request error', ref('ErrorResponse'), {
    ...Object.fromEntries(
      examples.map(([field, message]) => [
        message,
        { success: false, message, errors: [{ field, message }] },
      ])
    ),
    ...Object.fromEntries(otherMessages.map((message) => [message, { success: false, message }])),
  });

const unauthorized = error(
  'Missing, invalid or expired token',
  'Not authorized, no token',
  'Not authorized, token invalid or expired',
  'Not authorized, user not found or deactivated'
);
const wrongRole = (role) => `Access denied: requires role ${role}`;
const tooMany = error(
  'Rate limit: 20 requests per 15 minutes per IP',
  'Too many attempts, please try again later'
);

const body = (schema, examples) => ({
  required: true,
  content: json(ref(schema), {
    examples: Object.fromEntries(
      Object.entries(examples).map(([name, value]) => [name, { summary: name, value }])
    ),
  }),
});

const secured = [{ bearerAuth: [] }];

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Submission id (MongoDB ObjectId)',
  schema: { type: 'string', pattern: '^[a-fA-F0-9]{24}$' },
  example: '6650f1a2b3c4d5e6f7a8b9c0',
};

const statusParam = {
  name: 'status',
  in: 'query',
  required: false,
  description: 'Return only submissions with this status',
  schema: { type: 'string', enum: SUBMISSION_STATUSES },
};

const statusErrors = invalid([
  ['status', `Status must be one of: ${SUBMISSION_STATUSES.join(', ')}`],
  ['status', 'Status must be a single value'],
]);

// Example documents
const contributorId = '6650f0c1b3c4d5e6f7a8b901';
const reviewerId = '6650f0c1b3c4d5e6f7a8b902';
const createdAt = '2026-01-15T10:30:00.000Z';
const reviewedAt = '2026-01-16T09:00:00.000Z';
const title = 'Quarterly sales report';
const description = 'Summary of sales figures for the last quarter, by region.';
const rejection = 'Please add the figures for the northern region.';

const user = { id: contributorId, name: 'Asha Rao', email: 'asha@example.com', role: 'CONTRIBUTOR' };

const submission = (overrides = {}) => ({
  _id: '6650f1a2b3c4d5e6f7a8b9c0',
  title,
  description,
  category: 'Finance',
  contributor: contributorId,
  status: 'PENDING',
  resubmissionCount: 0,
  maxResubmissions: MAX_RESUBMISSIONS,
  reviewedBy: null,
  reviewComment: null,
  reviewedAt: null,
  history: [{ version: 1, title, description, status: 'PENDING', submittedAt: createdAt }],
  createdAt,
  updatedAt: createdAt,
  __v: 0,
  remainingResubmissions: MAX_RESUBMISSIONS,
  canResubmit: false,
  id: '6650f1a2b3c4d5e6f7a8b9c0',
  ...overrides,
});

const reviewer = { _id: reviewerId, name: 'Reviewer', id: reviewerId };
const contributorRef = { _id: contributorId, name: user.name, email: user.email, id: contributorId };

const rejectedHistory = {
  version: 1,
  title,
  description,
  status: 'REJECTED',
  reviewComment: rejection,
  submittedAt: createdAt,
};

const rejected = submission({
  status: 'REJECTED',
  reviewedBy: reviewerId,
  reviewComment: rejection,
  reviewedAt,
  history: [rejectedHistory],
  updatedAt: reviewedAt,
  canResubmit: true,
});

const resubmitted = submission({
  description: `${description} Northern region added.`,
  resubmissionCount: 1,
  history: [
    rejectedHistory,
    {
      version: 2,
      title,
      description: `${description} Northern region added.`,
      status: 'PENDING',
      submittedAt: '2026-01-17T08:00:00.000Z',
    },
  ],
  updatedAt: '2026-01-17T08:00:00.000Z',
  remainingResubmissions: 1,
});

const one = (value) => ({ success: true, submission: value });
const contentExample = { title, description, category: 'Finance' };

const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Submission Review System API',
    version: '1.0.0',
    description: [
      'Contributors submit entries and reviewers approve or reject them.',
      '',
      `**Business rule:** a rejected entry can be resubmitted at most ${MAX_RESUBMISSIONS} times.`,
      '',
      '**Authorize:** call `POST /api/auth/login`, copy `token` from the response, click **Authorize** and paste it (without the word `Bearer`).',
      '',
      'Every error has the shape `{ "success": false, "message": "..." }`. A browser request from an origin that is not allowed gets `403` "Origin not allowed by CORS".',
      '',
      `Every submission action is recorded in an audit log (${AUDIT_ACTIONS.join(', ')}).`,
    ].join('\n'),
  },
  // Swagger UI preselects the first server, so list the one this instance is.
  servers: process.env.NODE_ENV === 'production' ? [PRODUCTION, LOCAL] : [LOCAL, PRODUCTION],
  tags: [{ name: 'Health' }, { name: 'Auth' }, { name: 'Submissions' }],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        description: 'Role: **public**.',
        responses: {
          200: response('The server is running; `db` is the database connection state', ref('Health'), {
            Connected: { status: 'ok', db: 'connected' },
          }),
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Create an account and get a token',
        description:
          'Role: **public** (rate limited). Registering as `REVIEWER` also needs `inviteCode`.',
        requestBody: body('RegisterRequest', {
          Contributor: {
            name: user.name,
            email: user.email,
            password: 'Example@123',
            role: 'CONTRIBUTOR',
          },
          Reviewer: {
            name: 'Ravi Kumar',
            email: 'ravi@example.com',
            password: 'Example@123',
            role: 'REVIEWER',
            inviteCode: '<reviewer invite code>',
          },
        }),
        responses: {
          201: response('Account created', ref('AuthResponse'), {
            Created: { success: true, token: '<jwt>', user },
          }),
          400: invalid([
            ['name', 'Name is required'],
            ['name', 'Name must be 2 to 50 characters'],
            ['email', 'A valid email is required'],
            ['password', 'Password is required'],
            ['password', 'Password must be at least 6 characters'],
            ['role', 'Role is required'],
            ['role', `Role must be one of: ${ROLES.join(', ')}`],
            ['inviteCode', 'Invite code must be a string'],
          ]),
          403: error('Wrong or missing reviewer invite code', 'Invalid reviewer invite code'),
          409: error('The email is taken', 'Email already registered'),
          429: tooMany,
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and get a token',
        description: 'Role: **public** (rate limited).',
        requestBody: body('LoginRequest', {
          Login: { email: user.email, password: 'Example@123' },
        }),
        responses: {
          200: response('Logged in', ref('AuthResponse'), {
            'Logged in': { success: true, token: '<jwt>', user },
          }),
          400: invalid([
            ['email', 'A valid email is required'],
            ['password', 'Password is required'],
          ]),
          401: error('Wrong email or password', 'Invalid email or password'),
          403: error('The account is deactivated', 'Account is deactivated'),
          429: tooMany,
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get the logged-in user',
        description: 'Role: **CONTRIBUTOR** or **REVIEWER**.',
        security: secured,
        responses: {
          200: response('The current user', ref('MeResponse'), {
            'Current user': { success: true, user },
          }),
          401: unauthorized,
        },
      },
    },
    '/api/submissions': {
      post: {
        tags: ['Submissions'],
        summary: 'Create a submission',
        description: 'Role: **CONTRIBUTOR**. The new entry is `PENDING`.',
        security: secured,
        requestBody: body('ContentRequest', { 'New submission': contentExample }),
        responses: {
          201: response('Created', ref('SubmissionResponse'), { Created: one(submission()) }),
          400: invalid([
            ['title', 'Title is required'],
            ['title', 'Title must be 3 to 120 characters'],
            ['description', 'Description is required'],
            ['description', 'Description must be 10 to 5000 characters'],
            ['category', 'Category must be a string'],
            ['category', 'Category must be at most 50 characters'],
          ]),
          401: unauthorized,
          403: error('Not a contributor', wrongRole('CONTRIBUTOR')),
        },
      },
      get: {
        tags: ['Submissions'],
        summary: 'List all submissions',
        description: 'Role: **REVIEWER**. Newest first, with the contributor name and email.',
        security: secured,
        parameters: [statusParam],
        responses: {
          200: response('All matching submissions', ref('SubmissionListResponse'), {
            'One submission': {
              success: true,
              count: 1,
              submissions: [submission({ contributor: contributorRef })],
            },
          }),
          400: statusErrors,
          401: unauthorized,
          403: error('Not a reviewer', wrongRole('REVIEWER')),
        },
      },
    },
    '/api/submissions/my': {
      get: {
        tags: ['Submissions'],
        summary: 'List my submissions',
        description: 'Role: **CONTRIBUTOR**. Newest first.',
        security: secured,
        parameters: [statusParam],
        responses: {
          200: response('Your matching submissions', ref('SubmissionListResponse'), {
            'One submission': { success: true, count: 1, submissions: [submission()] },
          }),
          400: statusErrors,
          401: unauthorized,
          403: error('Not a contributor', wrongRole('CONTRIBUTOR')),
        },
      },
    },
    '/api/submissions/{id}': {
      get: {
        tags: ['Submissions'],
        summary: 'Get one submission',
        description: 'Role: **REVIEWER** (any submission) or **CONTRIBUTOR** (own only).',
        security: secured,
        parameters: [idParam],
        responses: {
          200: response('The submission', ref('SubmissionResponse'), {
            Rejected: one({ ...rejected, contributor: contributorRef, reviewedBy: reviewer }),
          }),
          400: invalid([['id', 'Invalid submission id']]),
          401: unauthorized,
          403: error('Not the owner', 'You can only view your own submissions'),
          404: error('No such submission', 'Submission not found'),
        },
      },
    },
    '/api/submissions/{id}/review': {
      patch: {
        tags: ['Submissions'],
        summary: 'Approve or reject a pending submission',
        description: [
          'Role: **REVIEWER**. A comment of at least 3 characters is required when rejecting.',
          '',
          '**Stale-review protection:** send `version`, the attempt you are looking at (`resubmissionCount + 1`). If the contributor has resubmitted since, the answer is `409` and nothing changes. Without `version`, the review applies to the current attempt. The check and the write are one atomic update.',
        ].join('\n'),
        security: secured,
        parameters: [idParam],
        requestBody: body('ReviewRequest', {
          Reject: { decision: 'REJECTED', comment: rejection, version: 1 },
          Approve: { decision: 'APPROVED', comment: 'Looks good.', version: 1 },
        }),
        responses: {
          200: response('Reviewed', ref('SubmissionResponse'), { Rejected: one(rejected) }),
          400: invalid(
            [
              ['id', 'Invalid submission id'],
              ['version', 'Version must be an integer of at least 1'],
              ['decision', 'Decision is required'],
              ['decision', 'Decision must be one of: APPROVED, REJECTED'],
              ['comment', 'Comment must be a string'],
              ['comment', 'Comment must be at most 1000 characters'],
              ['comment', 'A comment is required when rejecting'],
              ['comment', 'A comment of at least 3 characters is required when rejecting'],
            ],
            'Submission has already been reviewed'
          ),
          401: unauthorized,
          403: error('Not a reviewer', wrongRole('REVIEWER')),
          404: error('No such submission', 'Submission not found'),
          409: error(
            '`version` is out of date',
            'Submission has changed since you loaded it, please refresh'
          ),
        },
      },
    },
    '/api/submissions/{id}/resubmit': {
      put: {
        tags: ['Submissions'],
        summary: 'Edit and resubmit a rejected submission',
        description: [
          'Role: **CONTRIBUTOR**, owner only.',
          '',
          `**Business rule:** at most ${MAX_RESUBMISSIONS} resubmissions, so at most ${MAX_RESUBMISSIONS + 1} versions. The ownership, status and limit checks and the update are one atomic \`findOneAndUpdate\`, so concurrent requests cannot get past the limit.`,
          '',
          `- At the limit: \`400\` "Maximum resubmission limit reached (${MAX_RESUBMISSIONS})", and a \`BLOCKED\` audit entry is written.`,
          '- Lost a race with another request: `409` "Submission was modified, please refresh".',
          '',
          'An omitted `category` keeps the previous one; `""` clears it.',
        ].join('\n'),
        security: secured,
        parameters: [idParam],
        requestBody: body('ContentRequest', {
          Resubmission: { ...contentExample, description: resubmitted.description },
        }),
        responses: {
          200: response('Resubmitted; the entry is `PENDING` again', ref('SubmissionResponse'), {
            'Resubmission 1': one(resubmitted),
          }),
          400: invalid(
            [
              ['id', 'Invalid submission id'],
              ['title', 'Title must be 3 to 120 characters'],
              ['description', 'Description must be 10 to 5000 characters'],
              ['category', 'Category must be at most 50 characters'],
            ],
            `Maximum resubmission limit reached (${MAX_RESUBMISSIONS})`,
            'Only rejected submissions can be resubmitted'
          ),
          401: unauthorized,
          403: error(
            'Not a contributor, or not the owner',
            'You can only resubmit your own submissions',
            wrongRole('CONTRIBUTOR')
          ),
          404: error('No such submission', 'Submission not found'),
          409: error('Changed by another request first', 'Submission was modified, please refresh'),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ROLES },
        },
      },
      UserRef: {
        type: 'object',
        description: 'A referenced user, filled in by the API',
        properties: {
          _id: { type: 'string' },
          id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email', description: 'Contributors only' },
        },
      },
      HistoryEntry: {
        type: 'object',
        properties: {
          version: { type: 'integer', minimum: 1, maximum: MAX_RESUBMISSIONS + 1 },
          title: { type: 'string' },
          description: { type: 'string' },
          status: { type: 'string', enum: SUBMISSION_STATUSES },
          reviewComment: { type: 'string', nullable: true },
          submittedAt: { type: 'string', format: 'date-time' },
        },
      },
      Submission: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          category: { type: 'string' },
          contributor: {
            description: 'User id, or a UserRef in the reviewer list and the single view',
            oneOf: [{ type: 'string' }, ref('UserRef')],
          },
          status: { type: 'string', enum: SUBMISSION_STATUSES },
          resubmissionCount: { type: 'integer', minimum: 0, maximum: MAX_RESUBMISSIONS },
          maxResubmissions: { type: 'integer', example: MAX_RESUBMISSIONS },
          reviewedBy: {
            description: 'null while pending; a user id, or a UserRef in lists and the single view',
            nullable: true,
            oneOf: [{ type: 'string' }, ref('UserRef')],
          },
          reviewComment: { type: 'string', nullable: true },
          reviewedAt: { type: 'string', format: 'date-time', nullable: true },
          history: { type: 'array', items: ref('HistoryEntry') },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          __v: { type: 'integer' },
          remainingResubmissions: {
            type: 'integer',
            readOnly: true,
            description: 'Virtual: maxResubmissions - resubmissionCount',
          },
          canResubmit: {
            type: 'boolean',
            readOnly: true,
            description: 'Virtual: true when REJECTED and under the limit',
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['success', 'message'],
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          errors: {
            type: 'array',
            description: 'Validation errors only',
            items: {
              type: 'object',
              properties: { field: { type: 'string' }, message: { type: 'string' } },
            },
          },
        },
      },
      Health: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          db: { type: 'string', enum: ['disconnected', 'connected', 'connecting', 'disconnecting'] },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password', 'role'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 50 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          role: { type: 'string', enum: ROLES },
          inviteCode: { type: 'string', description: 'Required for REVIEWER' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      ContentRequest: {
        type: 'object',
        required: ['title', 'description'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 120 },
          description: { type: 'string', minLength: 10, maxLength: 5000 },
          category: { type: 'string', maxLength: 50, nullable: true },
        },
      },
      ReviewRequest: {
        type: 'object',
        required: ['decision'],
        properties: {
          decision: { type: 'string', enum: ['APPROVED', 'REJECTED'] },
          comment: {
            type: 'string',
            maxLength: 1000,
            nullable: true,
            description: 'Required (min 3) when rejecting',
          },
          version: {
            type: 'integer',
            minimum: 1,
            description: 'The attempt being reviewed: resubmissionCount + 1',
          },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: { success: { type: 'boolean' }, token: { type: 'string' }, user: ref('User') },
      },
      MeResponse: {
        type: 'object',
        properties: { success: { type: 'boolean' }, user: ref('User') },
      },
      SubmissionResponse: {
        type: 'object',
        properties: { success: { type: 'boolean' }, submission: ref('Submission') },
      },
      SubmissionListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          count: { type: 'integer' },
          submissions: { type: 'array', items: ref('Submission') },
        },
      },
    },
  },
};

export default openapi;
