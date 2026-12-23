# Submission Review System: Backend API

REST API for the Submission Review Management System. Contributors submit entries, reviewers approve or reject them with a comment, and a rejected entry can be resubmitted **at most twice**.

- **Live API:** https://submission-review-backend.onrender.com/api/health
- **API docs (Swagger):** https://submission-review-backend.onrender.com/api/docs
- **Live app (frontend):** https://submission-review-frontend.vercel.app
- **Main repository (frontend, backend and full docs):** https://github.com/r-pranav-2007/Submission-Review-System

The API runs on Render's free tier, so the first request after a quiet period can take up to a minute while the service wakes up.

## Overview

- Two roles: `CONTRIBUTOR` and `REVIEWER`. Contributors register freely; reviewers need an invite code.
- JWT login, with the role checked against the database on every request, so role changes and deactivated accounts take effect immediately.
- Each submission keeps a `history` of every version with its decision and comment.
- Every refused resubmission because of the limit is written to an `audit_logs` collection.
- Reviews are protected against stale data: a reviewer cannot decide on a version that has changed since they loaded it.
- Input validation, rate limiting on login and register, and CORS restricted to known origins.

## Tech stack

| Area | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express ^5.3.0 |
| Database | MongoDB Atlas with Mongoose ^9.13.2 |
| Auth | jsonwebtoken ^9.0.3 (HS256, `Authorization: Bearer <token>`), bcryptjs ^3.0.3 for password hashing |
| Validation and security | express-validator ^7.3.2, express-rate-limit ^8.7.5, cors ^2.8.6 |
| Other | morgan ^1.12.1 (request logging), dotenv ^18.0.10, nodemon ^3.1.14 (development) |
| Hosting | Render (web service) |

## Business rule: at most 2 resubmissions

A contributor may resubmit a rejected entry **at most 2 times**, so an entry has at most 3 versions: the original plus 2 resubmissions.

The ownership check, status check, limit check and update run as **one atomic `findOneAndUpdate`**, so two fast clicks or two open tabs cannot both get through:

```js
{
  _id: id,
  contributor: req.user.id,                                 // only the owner
  status: 'REJECTED',                                       // only rejected entries
  resubmissionCount: { $eq: count, $lt: MAX_RESUBMISSIONS } // count = value just read; MAX_RESUBMISSIONS = 2
}
```

The update sets the new content, moves the status back to `PENDING`, clears the previous review, increments `resubmissionCount` and adds a new `history` entry. The schema backs this up: `resubmissionCount` has `max: 2`.

When the filter matches nothing, the API reloads the submission to explain why:

| Situation | Response |
|---|---|
| Limit reached (`resubmissionCount` is already 2) | `400` "Maximum resubmission limit reached (2)" and a `BLOCKED` audit entry |
| The submission is not `REJECTED` | `400` "Only rejected submissions can be resubmitted" |
| The user is not the owner | `403` "You can only resubmit your own submissions" |
| Another request changed it first | `409` "Submission was modified, please refresh" |
| It does not exist | `404` "Submission not found" |

Reviews work the same way: the reviewer sends the `version` they were looking at, and the update only matches while the entry is still `PENDING` at that version. Otherwise the API answers `409` (changed since loaded) or `400` (already reviewed).

## API endpoints

Base URL: `https://submission-review-backend.onrender.com/api` (locally `http://localhost:5000/api`). All bodies are JSON. Errors have the shape `{ "success": false, "message": "..." }`; validation errors also include `errors: [{ field, message }]`.

| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| GET | `/health` | Public | — | `200` `{ status, db }` |
| POST | `/auth/register` | Public, rate limited | `name`, `email`, `password` (min 6), `role`, `inviteCode` (reviewers only) | `201` `{ token, user }` |
| POST | `/auth/login` | Public, rate limited | `email`, `password` | `200` `{ token, user }` |
| GET | `/auth/me` | Logged in | — | `200` `{ user }` |
| POST | `/submissions` | CONTRIBUTOR | `title` (3–120), `description` (10–5000), `category` (optional, max 50) | `201` `{ submission }` |
| GET | `/submissions/my?status=` | CONTRIBUTOR | — | `200` `{ count, submissions }` |
| GET | `/submissions?status=` | REVIEWER | — | `200` `{ count, submissions }` |
| GET | `/submissions/:id` | Owner or REVIEWER | — | `200` `{ submission }` |
| PATCH | `/submissions/:id/review` | REVIEWER | `decision` (`APPROVED` or `REJECTED`), `comment` (required when rejecting, min 3), `version` | `200` `{ submission }` |
| PUT | `/submissions/:id/resubmit` | CONTRIBUTOR (owner) | `title`, `description`, `category` | `200` `{ submission }` |

`status` is optional and one of `PENDING`, `APPROVED` or `REJECTED`. Common errors: `400` validation, `401` missing or invalid token, `403` wrong role or not the owner, `404` not found, `409` conflict, `429` too many login or register attempts (20 per 15 minutes per IP). Submission responses include `canResubmit` and `remainingResubmissions`.

## API docs

Interactive Swagger UI: [submission-review-backend.onrender.com/api/docs](https://submission-review-backend.onrender.com/api/docs) (locally http://localhost:5000/api/docs). The raw OpenAPI 3.0 document is at `/api/docs.json`; its source is `docs/openapi.js`.

To call a protected endpoint from the page:

1. Open **POST /api/auth/login**, click **Try it out**, enter your email and password, and click **Execute**.
2. Copy the `token` value from the response.
3. Click **Authorize** at the top, paste the token (without the word `Bearer`), and click **Authorize**.

The token decides which endpoints you may call: contributor and reviewer endpoints need an account with that role.

## Environment variables

Copy `.env.example` to `.env` and fill it in. Never commit `.env`.

| Variable | Required | Description |
|---|---|---|
| `PORT` | no | Port the API listens on (default `5000`; Render sets it automatically) |
| `MONGO_URI` | yes | MongoDB connection string, including the database name |
| `JWT_SECRET` | yes | Long random secret used to sign login tokens |
| `JWT_EXPIRES_IN` | no | Token lifetime, e.g. `1d` |
| `CLIENT_URL` | yes | Allowed browser origins (CORS), comma-separated, no trailing slash, e.g. `http://localhost:5173` |
| `NODE_ENV` | yes | `development` locally, `production` when deployed |
| `REVIEWER_INVITE_CODE` | no | Code needed to register as a reviewer; reviewer registration is disabled while it is empty |
| `SEED_REVIEWER_EMAIL` | for seeding | Email of the reviewer created by `npm run seed` |
| `SEED_REVIEWER_PASSWORD` | for seeding | Password of that reviewer (min 6 characters) |
| `SEED_REVIEWER_NAME` | for seeding | Display name of that reviewer |

## Run locally

**Prerequisites:** Node.js 20 or newer, npm, and a MongoDB Atlas connection string (a free M0 cluster is enough).

```bash
git clone https://github.com/r-pranav-2007/Submission-Review-System---Backend.git
cd Submission-Review-System---Backend
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Fill in `.env` (at least `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` and the `SEED_REVIEWER_*` values), then:

```bash
npm install
npm run seed              # creates or refreshes the reviewer account from SEED_REVIEWER_*
npm run dev               # starts the API on http://localhost:5000 with auto-reload
```

Check http://localhost:5000/api/health; it should return `{"status":"ok","db":"connected"}`. Use `npm start` to run without auto-reload, as in production.

## Project structure

```
config/        database connection
controllers/   request handlers for auth and submissions
docs/          OpenAPI spec behind /api/docs
middleware/    auth, role checks, validation and error handling
models/        Mongoose models: User, Submission, AuditLog
routes/        Express routers
scripts/       seed script
utils/         shared helpers
validators/    express-validator rules
server.js      app setup and entry point
```

## Author

Pranav. See the [main repository](https://github.com/r-pranav-2007/Submission-Review-System) for the frontend, the database schema and the full documentation.
