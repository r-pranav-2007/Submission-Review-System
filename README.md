# Submission Review Management System

A MERN web application for reviewing submitted work. **Contributors** submit entries (a title, a description and an optional category). **Reviewers** approve or reject them, with a comment that is required when rejecting. A rejected entry can be edited and resubmitted, but **at most twice**. The backend enforces this limit in a single atomic database update, so it holds even under concurrent requests. Every version of an entry is kept in its history, and every action, including blocked resubmission attempts, is written to an append-only audit log.

## Live links

| | URL |
|---|---|
| Frontend | [submission-review-frontend.vercel.app](https://submission-review-frontend.vercel.app) |
| Backend | [submission-review-backend.onrender.com](https://submission-review-backend.onrender.com) |
| Health check | [submission-review-backend.onrender.com/api/health](https://submission-review-backend.onrender.com/api/health) |
| API docs (Swagger) | [submission-review-backend.onrender.com/api/docs](https://submission-review-backend.onrender.com/api/docs) |

> The backend runs on a free plan and sleeps when idle, so the first request after a quiet period can take up to a minute to answer. The app starts waking it up as soon as the page loads; if a request still times out, wait a moment and try again.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Reviewer | `reviewer@review.com` | provided separately |

Contributors can self-register on the **Create an account** page; no invite is needed. Registering as a reviewer requires the reviewer invite code (`REVIEWER_INVITE_CODE`).

## Features

**Contributor**

- Register and log in; the session is restored on page reload.
- Create a submission with client-side validation that mirrors the backend rules, including a live character count.
- See their own submissions as cards with status badge, category, submitted and updated dates, and the reviewer's comment (highlighted when rejected).
- Stats (Total / Pending / Approved / Rejected) and filter tabs (All / Pending / Approved / Rejected).
- Resubmit a rejected entry from a prefilled form; a counter shows "Resubmissions used: X / 2".
- After the second resubmission has been rejected, the Resubmit button is gone and a notice explains that the limit is reached.
- View the full version history (v3, v2, v1) with each version's status and comment.

**Reviewer**

- See all submissions with the contributor's name and email; opens on the **Pending** tab.
- Stats and filter tabs across all submissions.
- A details view with the full description, category, resubmission counter and history.
- Approve (comment optional) or reject (comment of at least 3 characters required).
- Stale-review protection: if the entry was resubmitted or reviewed in another tab, the action is refused and the list is refreshed.
- A table on desktop that turns into cards on narrow screens.

**Both**

- Role-based routes: each role sees only its own dashboard; an expired or invalid token logs the user out.
- Accessible dialogs (Esc closes them, focus moves in and back, Tab stays inside), visible focus outlines, and a page title per route.
- Every action refetches the list from the API, so the screen always shows what the database holds.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React ^19.3.1, React Router ^7.18.7, Axios ^1.22.0, Vite ^8.4.0, plain CSS with custom properties, ESLint ^10.15.0 |
| Backend | Node.js 20+, Express ^5.3.0, express-validator ^7.3.2, express-rate-limit ^8.7.5, cors ^2.8.6, morgan ^1.12.1, dotenv ^18.0.10, nodemon ^3.1.14 (development) |
| Database | MongoDB Atlas with Mongoose ^9.13.2 |
| Auth | JSON Web Tokens (jsonwebtoken ^9.0.3, HS256) sent as `Authorization: Bearer <token>`; passwords hashed with bcryptjs ^3.0.3 |
| Deployment | Render (backend web service), Vercel (frontend static site), MongoDB Atlas (database) |

## User roles and permissions

| Action | CONTRIBUTOR | REVIEWER |
|---|:---:|:---:|
| Register | ✅ | ✅ with invite code |
| Log in, view own profile | ✅ | ✅ |
| Create a submission | ✅ | ❌ |
| List own submissions | ✅ | ❌ |
| List all submissions | ❌ | ✅ |
| View one submission | ✅ own only | ✅ any |
| Approve or reject a submission | ❌ | ✅ (only while `PENDING`) |
| Resubmit a submission | ✅ own, only when `REJECTED`, at most 2 times | ❌ |

The role is checked on every request against the database (not only the token), so role changes and deactivated accounts take effect immediately.

## Business rule: at most 2 resubmissions

A contributor may resubmit a rejected entry **at most 2 times**, so an entry has at most 3 versions: the original plus 2 resubmissions. A third resubmission is refused.

**How it is enforced.** The ownership check, the status check, the limit check and the update run as **one atomic `findOneAndUpdate`**, so two fast clicks or two tabs cannot both get through. The filter is:

```js
{
  _id: id,
  contributor: req.user.id,                                 // only the owner
  status: 'REJECTED',                                       // only rejected entries
  resubmissionCount: { $eq: count, $lt: MAX_RESUBMISSIONS } // count = value just read; MAX_RESUBMISSIONS = 2
}
```

The update sets the new title and description, sets `status` to `PENDING`, clears `reviewedBy`, `reviewComment` and `reviewedAt`, increments `resubmissionCount`, and pushes a new `history` entry with `version: count + 2`. The schema backs this up: `resubmissionCount` has `max: 2`, and `maxResubmissions` is immutable.

**Error responses.** When the filter matches nothing, the API reloads the submission to explain why:

| Situation | Response |
|---|---|
| The limit is reached (`resubmissionCount` is already 2) | `400` "Maximum resubmission limit reached (2)" |
| The submission is not `REJECTED` | `400` "Only rejected submissions can be resubmitted" |
| The user is not the owner | `403` "You can only resubmit your own submissions" |
| Another request changed it first (race) | `409` "Submission was modified, please refresh" |
| It does not exist | `404` "Submission not found" |

**Audit.** Every refused attempt because of the limit writes a `BLOCKED` entry to `audit_logs` (`fromStatus` and `toStatus` `REJECTED`, message "Resubmission limit reached"). The UI also hides the Resubmit button once `canResubmit` is `false`, but the backend never relies on that.

**Stale-review protection.** The reviewer's request includes `version`, the attempt they were looking at (`resubmissionCount + 1`). The review is also one atomic update, filtered on `{ _id, status: 'PENDING', resubmissionCount: version - 1 }`, that writes the decision and the matching `history` entry together. If the contributor resubmitted in the meantime, the API answers `409` "Submission has changed since you loaded it, please refresh". If another reviewer already decided, it answers `400` "Submission has already been reviewed". The dashboard shows the message and reloads the list.

## API endpoints

Base URL: `https://submission-review-backend.onrender.com/api` (locally `http://localhost:5000/api`). All bodies are JSON. Every error response has the shape `{ "success": false, "message": "..." }`; validation errors also include `errors: [{ field, message }]`.

**Auth**

| Method | Path | Access | Body | Success | Errors |
|---|---|---|---|---|---|
| POST | `/auth/register` | Public (rate limited) | `name`, `email`, `password` (min 6), `role` (`CONTRIBUTOR` or `REVIEWER`), `inviteCode` (reviewers) | `201` `{ token, user }` | `400` validation, `403` invalid invite code, `409` email already registered, `429` too many attempts |
| POST | `/auth/login` | Public (rate limited) | `email`, `password` | `200` `{ token, user }` | `400` validation, `401` invalid email or password, `403` account deactivated, `429` too many attempts |
| GET | `/auth/me` | Logged in | — | `200` `{ user }` | `401` |

**Submissions** (all require a token; `401` without a valid one, `403` for the wrong role)

| Method | Path | Access | Body | Success | Errors |
|---|---|---|---|---|---|
| POST | `/submissions` | CONTRIBUTOR | `title` (3–120), `description` (10–5000), `category` (optional, max 50) | `201` `{ submission }` | `400` validation |
| GET | `/submissions/my?status=` | CONTRIBUTOR | — (`status` optional: `PENDING`, `APPROVED`, `REJECTED`) | `200` `{ count, submissions }` | `400` invalid status |
| GET | `/submissions?status=` | REVIEWER | — (`status` optional) | `200` `{ count, submissions }` with contributor name and email | `400` invalid status |
| GET | `/submissions/:id` | Owner or REVIEWER | — | `200` `{ submission }` | `400` invalid id, `403` not the owner, `404` |
| PATCH | `/submissions/:id/review` | REVIEWER | `decision` (`APPROVED` or `REJECTED`), `comment` (max 1000; min 3 when rejecting), `version` (optional, integer ≥ 1) | `200` `{ submission }` | `400` validation or already reviewed, `404`, `409` changed since loaded |
| PUT | `/submissions/:id/resubmit` | CONTRIBUTOR (owner) | `title`, `description`, `category` (same rules as create; omitted keeps it, `""` clears it) | `200` `{ submission }` | `400` validation, not rejected or limit reached, `403` not the owner, `404`, `409` race |

**Health**

| Method | Path | Access | Success |
|---|---|---|---|
| GET | `/health` | Public | `200` `{ "status": "ok", "db": "connected" }` |

Login and register each allow 20 requests per 15 minutes per IP. Unknown routes return `404`; a browser request from an origin not listed in `CLIENT_URL` returns `403`. Submission responses include the virtuals `canResubmit` and `remainingResubmissions`.

## API docs

Interactive Swagger UI: [submission-review-backend.onrender.com/api/docs](https://submission-review-backend.onrender.com/api/docs) (locally http://localhost:5000/api/docs). The raw OpenAPI 3.0 document is at `/api/docs.json`; its source is `backend/docs/openapi.js`.

To call a protected endpoint from the page:

1. Open **POST /api/auth/login**, click **Try it out**, enter your email and password, and click **Execute**.
2. Copy the `token` value from the response.
3. Click **Authorize** at the top, paste the token (without the word `Bearer`), and click **Authorize**.

The token decides which endpoints you may call: contributor and reviewer endpoints need an account with that role.

## Database schema

```mermaid
erDiagram
    USERS {
        ObjectId _id PK "auto-generated"
        string name "required, trimmed"
        string email UK "required, unique, lowercase"
        string password "bcrypt hashed, never returned"
        string role "CONTRIBUTOR or REVIEWER"
        boolean isActive "default true"
        date createdAt
        date updatedAt
    }

    SUBMISSIONS {
        ObjectId _id PK "auto-generated"
        string title "required"
        string description "required, entry content"
        string category "optional"
        ObjectId contributor FK "ref USERS, owner"
        string status "PENDING, APPROVED, REJECTED"
        number resubmissionCount "default 0, max 2"
        number maxResubmissions "fixed 2, business rule"
        ObjectId reviewedBy FK "ref USERS, reviewer, nullable"
        string reviewComment "reason for approve or reject"
        date reviewedAt "nullable"
        array history "SUBMISSION_HISTORY entries"
        date createdAt
        date updatedAt
    }

    SUBMISSION_HISTORY {
        number version "1 = original, 2-3 = resubmits"
        string title "title of that version"
        string description "content of that version"
        string status "status at that time"
        string reviewComment "feedback on that version"
        date submittedAt
    }

    USER_REF {
        ObjectId _id FK "ref USERS"
        string name "populated copy"
        string email "populated copy"
    }

    AUDIT_LOGS {
        ObjectId _id PK "auto-generated"
        string action "SUBMIT, RESUBMIT, APPROVE, REJECT, BLOCKED"
        ObjectId performedBy FK "ref USERS"
        ObjectId submission FK "ref SUBMISSIONS"
        string fromStatus
        string toStatus
        string message "e.g. resubmission limit reached"
        date timestamp
    }

    USERS ||..o{ SUBMISSIONS : "1:M creates (contributor)"
    USERS |o..o{ SUBMISSIONS : "1:M reviews (reviewedBy)"
    SUBMISSIONS ||--|{ SUBMISSION_HISTORY : "1:M keeps versions (embedded)"
    SUBMISSIONS ||--|| USER_REF : "1:1 contributor (populated)"
    USERS ||..o{ AUDIT_LOGS : "1:M performs action"
    SUBMISSIONS ||..o{ AUDIT_LOGS : "1:M tracked in"
```

SVG export: [docs/collection-diagram.svg](docs/collection-diagram.svg)

The data lives in three MongoDB collections:

- **`users`**: name, unique email, bcrypt-hashed password (never returned), role (`CONTRIBUTOR` or `REVIEWER`), `isActive`, timestamps.
- **`submissions`**: title, description, optional category, `contributor` (reference to `users`), status (`PENDING`, `APPROVED`, `REJECTED`), `resubmissionCount` (0–2), `maxResubmissions` (fixed at 2), the review result (`reviewedBy`, `reviewComment`, `reviewedAt`) and an embedded `history` array with one entry per version. Indexed on `{ contributor, createdAt }` and `{ status, createdAt }`.
- **`audit_logs`**: an append-only trail of `SUBMIT`, `RESUBMIT`, `APPROVE`, `REJECT` and `BLOCKED` actions, each with the user, the submission, the status change and a timestamp. Indexed on `{ submission, timestamp }`.

See [docs/collection-diagram.md](docs/collection-diagram.md) for every field, relation and index, the embed-or-reference decisions and `mongosh` queries to check them.

## Project structure

```
.
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # authController, submissionController
│   ├── docs/openapi.js           # OpenAPI spec behind /api/docs
│   ├── middleware/               # auth (JWT), role, validate, rateLimit, error
│   ├── models/                   # User, Submission, AuditLog
│   ├── routes/                   # authRoutes, submissionRoutes
│   ├── scripts/seed.js           # creates or refreshes the seeded reviewer
│   ├── utils/                    # asyncHandler, audit (logAction), generateToken
│   ├── validators/               # express-validator rules
│   ├── server.js                 # Express app: CORS, routes, health check
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                  # axios client, authApi, submissionApi, tokenStorage
│   │   ├── components/           # Navbar, Modal, SubmissionForm, ReviewForm, HistoryTimeline, ...
│   │   ├── context/              # AuthContext (session restore, login, logout)
│   │   ├── hooks/                # useSubmissions, usePageTitle
│   │   ├── pages/                # Login, Register, ContributorDashboard, ReviewerDashboard, ...
│   │   ├── routes/               # ProtectedRoute, PublicOnlyRoute, HomeRedirect
│   │   ├── utils/                # date formatting, validation, submission helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vercel.json               # SPA rewrite for client-side routes
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── collection-diagram.md     # database documentation
│   └── collection-diagram.svg    # collection diagram
└── README.md
```

## Run locally

**Prerequisites:** Node.js 20 or newer, npm, Git, and a MongoDB Atlas connection string (a free M0 cluster is enough).

1. Clone the repository.

   ```bash
   git clone <REPOSITORY_URL>
   cd Submission-Review-System
   ```

2. Set up and start the backend.

   ```bash
   cd backend
   cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
   ```

   Fill in `.env` (see [Environment variables](#environment-variables)): at least `MONGO_URI`, `JWT_SECRET`, `REVIEWER_INVITE_CODE` and the `SEED_REVIEWER_*` values. Then:

   ```bash
   npm install
   npm run seed              # creates the reviewer account from SEED_REVIEWER_*
   npm run dev               # http://localhost:5000
   ```

3. In a second terminal, set up and start the frontend.

   ```bash
   cd frontend
   cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
   npm install
   npm run dev               # http://localhost:5173
   ```

4. Open http://localhost:5173. The API runs at http://localhost:5000/api, and http://localhost:5000/api/health should return `{"status":"ok","db":"connected"}`.

**Windows PowerShell tip:** if `npm` fails with "running scripts is disabled on this system", allow local scripts for your user once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Alternatively, run `npm.cmd` instead of `npm`, or use Command Prompt or Git Bash.

## Environment variables

Never commit `.env` files; only the `.env.example` templates are in the repository.

**Backend (`backend/.env`)**

| Variable | Required | Description | Example |
|---|---|---|---|
| `PORT` | no | Port the API listens on; Render sets it automatically | `5000` |
| `MONGO_URI` | yes | MongoDB connection string including the database name | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/submission_review` |
| `JWT_SECRET` | yes | Long random secret used to sign tokens | 64+ random hex characters |
| `JWT_EXPIRES_IN` | no | Token lifetime | `1d` |
| `CLIENT_URL` | yes | Allowed browser origins (CORS), comma-separated, no trailing slash | `http://localhost:5173,https://submission-review-frontend.vercel.app` |
| `NODE_ENV` | yes | `development` locally, `production` on Render | `production` |
| `REVIEWER_INVITE_CODE` | no | Code required to register as a reviewer; reviewer registration is disabled when empty | a secret string |
| `SEED_REVIEWER_EMAIL` | for seeding | Email of the seeded reviewer | `reviewer@review.com` |
| `SEED_REVIEWER_PASSWORD` | for seeding | Password of the seeded reviewer (min 6 characters) | a secret string |
| `SEED_REVIEWER_NAME` | for seeding | Display name of the seeded reviewer | `Reviewer` |

**Frontend (`frontend/.env`)**

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_API_URL` | yes | Backend API base URL, ending in `/api`. It is built into the bundle, so rebuild after changing it | `http://localhost:5000/api` or `https://submission-review-backend.onrender.com/api` |

## Deployment

The backend runs on **Render**, the frontend on **Vercel**, and the database on **MongoDB Atlas**.

**1. MongoDB Atlas**

1. Create a cluster and a database user with a strong password.
2. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere). Render's outbound IP addresses are not fixed, so this is required; the database user's password is what protects the data.
3. Copy the connection string and add the database name (`/submission_review`) before the query string.

**2. Backend on Render**

1. Create a **Web Service** from the GitHub repository.
2. Settings: **Root Directory** `backend`, **Runtime** Node, **Build Command** `npm install`, **Start Command** `npm start`, **Health Check Path** `/api/health`. Render picks the Node version from `engines` (`>=20`).
3. Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `REVIEWER_INVITE_CODE`, and `CLIENT_URL` (for now `http://localhost:5173`; it is updated in step 4). `PORT` is set by Render.
4. Deploy, then open `https://submission-review-backend.onrender.com/api/health` and check that it returns `{"status":"ok","db":"connected"}`.
5. Create the reviewer account by running `npm run seed` once from your machine with `MONGO_URI` and the `SEED_REVIEWER_*` values in `backend/.env` pointing at the production database.

With `NODE_ENV=production` the server trusts Render's proxy (so rate limiting sees the real client IP) and hides internal error details.

**3. Frontend on Vercel**

1. Import the same repository as a new project.
2. Settings: **Root Directory** `frontend`, **Framework Preset** Vite, **Build Command** `npm run build`, **Output Directory** `dist`.
3. Environment variable: `VITE_API_URL=https://submission-review-backend.onrender.com/api`.
4. Deploy. `frontend/vercel.json` rewrites every path to `index.html`, so refreshing `/contributor` or `/reviewer` works.

**4. Connect the two**

1. On Render, set `CLIENT_URL` to the Vercel URL, keeping localhost if you still develop locally: `http://localhost:5173,https://submission-review-frontend.vercel.app`. Save; Render redeploys.
2. If you change `VITE_API_URL` later, redeploy the frontend on Vercel, because the value is built into the bundle.
3. Open `https://submission-review-frontend.vercel.app`, log in as the reviewer and register a contributor to check the full flow.

## Testing with Postman

[`docs/postman/`](docs/postman) holds an end-to-end API test collection and two environments. No passwords are stored in them.

1. In Postman, import all three files: `Submission-Review-API.postman_collection.json`, `Local.postman_environment.json` and `Live.postman_environment.json`.
2. Pick the **Submission Review - Local** environment (`http://localhost:5000/api`, with the backend running) or **Submission Review - Live** (the Render backend).
3. In that environment, set `reviewerPassword` to the reviewer account's password.
4. Run the whole collection, in order, with the Collection Runner. All **82 tests** should pass.

Each run registers a new `postman.<timestamp>@test.com` contributor and creates test submissions and audit entries in the database the environment points to.

## Testing checklist

These scenarios were verified manually in Chrome and through the API before release. Run them again after each deployment.

- [ ] A contributor registers, logs in and creates two submissions; the stats show Total 2, Pending 2.
- [ ] Validation errors show for a short title or description, both in the form and from the backend.
- [ ] The reviewer sees both entries on the Pending tab with the contributor's name and email.
- [ ] Rejecting without a comment, or with only spaces, is blocked; rejecting with a comment works.
- [ ] The contributor sees the comment, highlighted, and a Resubmit button with a prefilled form.
- [ ] Resubmitting twice, with each version rejected, moves the counter to "2 / 2, Limit reached".
- [ ] After the third rejection there is no Resubmit button and the limit notice is shown; a direct API call returns `400` and writes a `BLOCKED` audit entry.
- [ ] The reviewer approves the other entry; the contributor sees APPROVED and no Resubmit button.
- [ ] History lists all versions, newest first (v3, v2, v1), each with its status and comment.
- [ ] Stale review, two reviewer tabs: rejecting in tab 1 and then approving in tab 2 shows "already been reviewed" and refreshes the list.
- [ ] Version change: a resubmission after the reviewer loaded the page makes the review return `409`, with the message "This submission changed since you loaded it. The list has been refreshed."
- [ ] Stats counts and all filter tabs match on both dashboards.
- [ ] At 375 px wide, the layout works: stats in two columns, reviewer rows as cards, dialogs fit the screen.
- [ ] Keyboard: visible focus everywhere; Esc closes dialogs and focus returns; no console errors.
- [ ] Production configuration (checked locally with `NODE_ENV=production`): `/api/health` responds, both origins in a comma-separated `CLIENT_URL` are allowed, and an unlisted origin is refused with `403`. After deploying, also check that refreshing `/contributor` or `/reviewer` works on Vercel.

## Git workflow

| Branch | Purpose |
|---|---|
| `main` | Stable, released code |
| `develop` | Integration branch; features are merged here first |
| `feature/backend-setup` | Express server, MongoDB connection, models, error handling, health check |
| `feature/auth` | Registration, login, JWT, role middleware, validation, reviewer invite code, rate limiting, reviewer seed script |
| `feature/submissions` | Submission API, atomic resubmission limit, stale-review check, audit log |
| `feature/frontend-setup` | React app, auth context, routing, login and register pages |
| `feature/frontend-dashboards` | Contributor and reviewer dashboards |
| `fix/cold-start-handling` | Longer request timeout, a clear message and a warm-up request for the backend's free-plan cold starts |
| `docs/readme-deployment` | Deployment readiness and documentation |

Each branch starts from `develop` and is merged back with `git merge --no-ff`, so every feature stays visible as its own group of commits in the history. `develop` is merged into `main` for a release.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description`, for example `feat(submissions): enforce max two resubmissions atomically`. The types used are `feat`, `fix`, `refactor`, `style`, `chore` and `docs`; the scope names the part of the project, such as `backend`, `frontend`, `auth`, `submissions`, `models` or `middleware`.

## Author

**Pranav**, GitHub [r-pranav-2007](https://github.com/r-pranav-2007)
