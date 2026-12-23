# Submission Review System: Frontend

The web app for the Submission Review Management System. **Contributors** submit entries (a title, a description and an optional category), and **reviewers** approve or reject them, with a comment that is required when rejecting. A rejected entry can be edited and resubmitted **at most twice**. This is a React single-page app that talks to a separate REST API, which stores the data and enforces the rules.

## Live links

| | URL |
|---|---|
| Frontend | https://submission-review-frontend.vercel.app |
| Backend API (health check) | https://submission-review-backend.onrender.com/api/health |
| API docs (Swagger) | https://submission-review-backend.onrender.com/api/docs |
| Backend repository | https://github.com/r-pranav-2007/Submission-Review-System---Backend |
| Main repository (frontend, backend and full docs) | https://github.com/r-pranav-2007/Submission-Review-System |

> The backend runs on a free plan and sleeps when idle, so the first request after a quiet period can take up to a minute. The app starts waking it up as soon as the page loads; if a request still times out, wait a moment and try again.

## Demo accounts

Contributors can self-register on the **Create an account** page. The reviewer login is provided separately. Registering a new reviewer requires an invite code.

## Features

**Contributor**

- Create a submission, with validation that mirrors the backend rules and a live character count.
- See your own submissions as cards with status, category, dates and the reviewer's comment.
- Resubmit a rejected entry from a prefilled form.
- View the version history of each entry.

**Reviewer**

- See all submissions with the contributor's name and email, opening on the **Pending** tab.
- Open the full details and history of an entry.
- Approve (comment optional) or reject (comment of at least 3 characters).
- If an entry changed since it was loaded, the review is refused, a message explains why and the list is refreshed.
- A table on desktop that turns into cards on narrow screens.

**Both**

- Stats, status filter tabs, search and sorting.
- Light and dark themes: follows the system setting until you choose one.
- Session restored on page reload; an expired or invalid token returns you to the sign-in page.
- Keyboard-friendly dialogs and visible focus outlines.

### The 2-resubmission limit

An entry has at most 3 versions: the original plus 2 resubmissions.

- Each contributor card shows **Resubmissions used: X / 2**, marked **Limit reached** at 2 / 2.
- A rejected entry under the limit has a **Resubmit** button, and the form says which resubmission this is.
- A rejected entry at the limit has no button, only a notice that it can no longer be resubmitted.

The UI only reflects the rule. The backend enforces it on every request.

## Tech stack

Versions are the ranges in `package.json`.

| Area | Packages |
|---|---|
| UI | react ^19.3.1, react-dom ^19.3.1 |
| Routing | react-router-dom ^7.18.7 |
| HTTP | axios ^1.22.0 |
| Build | vite ^8.4.0, @vitejs/plugin-react ^6.3.0 |
| Styling | Plain CSS with custom properties; @fontsource/inter ^5.3.1, @fontsource/plus-jakarta-sans ^5.3.1 |
| UI extras | lucide-react ^1.89.0 (icons), sonner ^2.0.8 (toasts), canvas-confetti ^1.9.4 |
| Linting | eslint ^10.15.0, @eslint/js ^10.0.1, eslint-plugin-react-hooks ^7.1.1, eslint-plugin-react-refresh ^0.5.8 |

## Pages and routes

| Route | Page | Who can see it |
|---|---|---|
| `/` | Landing page | Visitors; signed-in users are sent to their dashboard |
| `/login` | Sign in | Signed-out users only |
| `/register` | Create an account | Signed-out users only |
| `/contributor` | Contributor dashboard | `CONTRIBUTOR` |
| `/reviewer` | Reviewer dashboard | `REVIEWER` |
| `/unauthorized` | Access denied | Anyone |
| any other path | Page not found | Anyone |

**How role-based routing works**

- After sign-in, or on reload with a stored token, the user and role are read from the API (`GET /auth/me` on reload).
- `ProtectedRoute` sends signed-out visitors to `/login`, and users with the wrong role to `/unauthorized`.
- `PublicOnlyRoute` and `HomeRedirect` send signed-in users to the dashboard for their role.
- Any `401` from a protected request clears the token and returns to `/login`.

Route guards are a convenience for the user. The API checks the token and role on every request.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | yes | Backend API base URL, ending in `/api` with no trailing slash |

`.env.example` holds the local value:

```
VITE_API_URL=http://localhost:5000/api
```

The value is built into the bundle and is visible in the browser, so never put a secret in a `VITE_` variable. Do not commit your `.env` file.

## Run locally

**Prerequisites:** Node.js 20.19+ or 22.13+, npm, Git, and the [backend](https://github.com/r-pranav-2007/Submission-Review-System---Backend) running on http://localhost:5000 with `http://localhost:5173` listed in its `CLIENT_URL`.

```bash
git clone https://github.com/r-pranav-2007/Submission-Review-System---Frontend.git
cd Submission-Review-System---Frontend
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev               # http://localhost:5173
```

Other scripts:

```bash
npm run build             # production build in dist/
npm run preview           # serve the built app locally
npm run lint              # run ESLint
```

`npm run preview` uses a different port (4173 by default), so add that origin to the backend's `CLIENT_URL` if you use it.

## Project structure

```
src/
  api/          axios client, auth and submission calls, token storage, warm-up request
  context/      AuthContext: session restore, login, register, logout
  routes/       ProtectedRoute, PublicOnlyRoute, HomeRedirect, dashboard paths
  pages/        Landing, Login, Register, the two dashboards, Unauthorized, NotFound
  components/   layouts, cards, forms, dialogs, stats and other shared UI
  hooks/        data loading, search and sort, theme, page title and more
  utils/        formatting, validation and submission helpers
  theme/        light and dark theme state
  App.jsx       routes
  main.jsx      entry point
  index.css     all styles
public/         icons and web manifest
vercel.json     SPA rewrite for client-side routes
```

## Deployment (Vercel)

1. Import the repository as a new Vercel project.
2. Set **Framework Preset** to Vite, **Build Command** to `npm run build` and **Output Directory** to `dist`. For this standalone repository, leave **Root Directory** at the repository root. When deploying from the main repository, set it to `frontend`.
3. Add the environment variable `VITE_API_URL=https://submission-review-backend.onrender.com/api`.
4. Deploy, then add the Vercel URL to `CLIENT_URL` on the backend, or the browser's requests will be refused.

`vercel.json` rewrites every path to `index.html`, so refreshing `/contributor` or `/reviewer` works. If you change `VITE_API_URL`, redeploy, because the value is built into the bundle.

## Author

**Pranav**, GitHub [r-pranav-2007](https://github.com/r-pranav-2007)
