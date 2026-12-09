# Collections and Relations (the project's "ER diagram")

The Submission Review Management System keeps all of its data in **3 MongoDB collections** in the `submission_review` database. This page shows the fields of each collection, what is embedded inside a document, and how collections point to each other. It is the MongoDB version of an ER diagram.

| Collection | Model file | What it holds |
|---|---|---|
| `users` | `backend/models/User.js` | accounts with a role: `CONTRIBUTOR` or `REVIEWER` |
| `submissions` | `backend/models/Submission.js` | entries submitted by contributors, their current status, review result and full version history |
| `audit_logs` | `backend/models/AuditLog.js` | an append-only trail of every submit, resubmit, approve, reject and blocked resubmission attempt |

`SUBMISSION_HISTORY` and `USER_REF` in the diagram are **not collections**. History is an array stored inside each submission. `USER_REF` is the small `{ _id, name, email }` object Mongoose returns when the API calls `.populate("contributor", "name email")` (the reviewer's list and the details view). `reviewedBy` is populated the same way, with `name` only.

---

## Why each collection exists

Each collection answers one question the application must be able to answer. Remove it and something breaks.

| Collection | Its job | Without it | Written when | Read when |
|---|---|---|---|---|
| `users` | Knows who can log in, their hashed password and their role. The role drives every access-control check. | No login, no JWT, no way to tell a contributor from a reviewer. | register (a `REVIEWER` account also needs the `REVIEWER_INVITE_CODE`); `npm run seed` (the seeded reviewer) | login; every protected API call (the JWT carries the user id, and the role and `isActive` are re-read from `users` on each request); populating names in lists |
| `submissions` | The core of the system: the entry, its status (`PENDING` / `APPROVED` / `REJECTED`), the review result and `resubmissionCount`, which enforces the **max 2 resubmissions** rule. | Nothing to submit or review; the resubmission limit cannot be enforced. | create, resubmit (contributor); approve or reject (reviewer) | contributor dashboard (own submissions); reviewer dashboard (all submissions) |
| `audit_logs` | A permanent record of who did what and when, including attempts that were **blocked** by the resubmission limit. | Nobody can prove the limit was enforced or answer "who rejected this, and when?". | after every submission action (append-only: never updated, never deleted) | debugging; showing evaluators that blocked attempts were recorded |

**Why history is embedded but audit logs are not:** a submission's history is small (at most 3 versions: the original plus 2 resubmissions) and is always shown with that submission, so it lives inside it. Audit logs record every action across all submissions, keep growing, and must never change, so they get their own collection.

---

## The diagram

> The diagram is drawn from the Mermaid source in [Edit the diagram (Mermaid source)](#edit-the-diagram-mermaid-source) below, which GitHub renders as a picture.

An SVG export is the file `collection-diagram.svg` in this folder. Open it on its own in a browser and zoom in to read the field names.

**How to read it**

- A box is a collection (`USERS`, `SUBMISSIONS`, `AUDIT_LOGS`) or an embedded or populated object (marked `(embedded)`).
- A **solid line** means embedded: the data is stored inside the parent document, so no join is needed.
- A **dashed line** means reference: a field holds the `_id` of a document in another collection. Reading the other side needs `.populate()`, a second query or a `$lookup`.
- The symbols at the line ends are the counts: `||` exactly one, `|o` zero or one, `|<` one or more, `o<` zero or more.
- `PK` = primary key (`_id`), `FK` = holds a reference, `UK` = unique index.

### Edit the diagram (Mermaid source)

Paste this into [mermaid.live](https://mermaid.live) to change it and export a new SVG.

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

---

## Every relation, one row each

The type is read from left to right in the "Relation" column.

| # | Relation | Type | Field | Kind | Count |
|---|---|---|---|---|---|
| 1 | users → submissions (creator) | 1:M | `submissions.contributor` | reference (ObjectId) | each submission has exactly 1 contributor; a contributor has 0..many submissions |
| 2 | users → submissions (reviewer) | 1:M | `submissions.reviewedBy` | reference, `null` while `PENDING` | a submission has 0..1 reviewer; a reviewer reviews 0..many |
| 3 | submissions → history entries | 1:M | `submissions.history[]` | embedded array | 1..3 entries per submission: the original plus at most 2 resubmissions |
| 4 | submissions → contributor info | 1:1 | `contributor` after `.populate()` | populated object (not stored) | one per submission, built at read time |
| 5 | users → audit entries | 1:M | `audit_logs.performedBy` | reference | an entry has exactly 1 user; a user has 0..many entries |
| 6 | submissions → audit entries | 1:M | `audit_logs.submission` | reference | an entry points to 1 submission; a submission has 1..many entries |
| 7 | users ↔ submissions (who acted on what) | M:M | through `audit_logs` (`performedBy` + `submission`) | the audit collection acts as the junction table | a submission is touched by its contributor and zero or more reviewers; a reviewer touches many submissions |

---

## 1:1, 1:M and M:M in this project

| Type | Meaning | Example here | How MongoDB stores it | Line ends in the diagram |
|---|---|---|---|---|
| 1:1 | one A has at most one B, and that B belongs to one A | a submission and its contributor's display info | populated at read time from the `contributor` reference; nothing extra is stored | `\|\|` on both sides |
| 1:M (reference) | one A has many B, and each B belongs to one A | a contributor and their submissions | a reference on the "many" side: each submission stores `contributor` | `\|\|` on the "one" side, `o<` on the "many" side |
| 1:M (embedded) | one A has a few small B that are always read with A | a submission and its versions | an embedded array inside the parent (`history: [...]`) | `\|<` on the entries' side |
| M:M | one A has many B, and one B has many A | users and submissions they acted on | no separate link collection: each `audit_logs` entry pairs one user with one submission, like a SQL junction table | not drawn as one line: it is relations 5 and 6 together |

**Why reviewer ↔ submission is 1:M, not M:M:** a submission keeps only the reviewer who made the latest decision. A resubmission resets `reviewedBy` to `null`, and the next review sets it again. `history[]` keeps each version's status and comment but not its reviewer, so earlier reviewers survive only in `audit_logs` (the `performedBy` of the `APPROVE` / `REJECT` entries).

---

## Embed or reference: why each choice

| Data | Choice | Why |
|---|---|---|
| a submission's history | embed | small (at most 3 entries), always shown with the submission, and updated in the same atomic write as the status |
| review result (`reviewedBy`, `reviewComment`, `reviewedAt`) | fields on the submission | one current result per submission; it is part of its state |
| the contributor | reference (`ObjectId`) + `.populate()` | the user's name can change; the id is the real link, used for "my submissions" filters and ownership checks |
| audit entries | separate collection | they grow without limit, are never edited, and include blocked attempts that change no submission |

---

## How the business rule is enforced in the database

**Rule:** a contributor may resubmit an entry at most **2 times**. A third resubmission must be rejected.

The check and the update run as **one atomic operation**, so two quick clicks cannot both get through (`resubmitSubmission` in `backend/controllers/submissionController.js`):

```js
const current = await Submission.findById(id);
if (!current) return fail(res, 404, "Submission not found");
const count = current.resubmissionCount;

const submission = await Submission.findOneAndUpdate(
  {
    _id: id,
    contributor: req.user.id,                                   // only the owner
    status: "REJECTED",                                         // only rejected entries can be resubmitted
    resubmissionCount: { $eq: count, $lt: MAX_RESUBMISSIONS }   // the business rule (MAX_RESUBMISSIONS = 2)
  },
  {
    $set: {
      title, description,
      ...(category !== undefined && { category }),              // omitted keeps it, "" clears it
      status: "PENDING", reviewedBy: null, reviewComment: null, reviewedAt: null
    },
    $inc:  { resubmissionCount: 1 },
    $push: { history: { version: count + 2, title, description, status: "PENDING", submittedAt: new Date() } }
  },
  { returnDocument: "after", runValidators: true }
);

if (!submission) return rejectResubmit(req, res);
```

`$eq: count` pins the count that was read, so the `version` pushed into `history` can never be stale. If the filter matches nothing, `rejectResubmit` reloads the submission to explain why:

| Reason | Response | Audit entry |
|---|---|---|
| no such submission | `404` "Submission not found" | none |
| not the owner | `403` "You can only resubmit your own submissions" | none |
| not `REJECTED` | `400` "Only rejected submissions can be resubmitted" | none |
| `resubmissionCount` already 2 | `400` "Maximum resubmission limit reached (2)" | `BLOCKED`, message "Resubmission limit reached" |
| none of these (another request changed it first) | `409` "Submission was modified, please refresh" | none |

The schema backs the rule up as well: `resubmissionCount` has `max: 2`, and `maxResubmissions` is `immutable`.

**Reviews are atomic too, and protected against stale screens.** The reviewer's request carries `version`, the attempt they were looking at (`resubmissionCount + 1`). The update filters on `{ _id, status: "PENDING", resubmissionCount: version - 1 }` and writes `status`, `reviewedBy`, `reviewComment`, `reviewedAt` and `history.<n>.status` / `history.<n>.reviewComment` in the same write. If the entry was resubmitted since the reviewer loaded it, the API answers `409` "Submission has changed since you loaded it, please refresh"; if it is no longer `PENDING`, `400` "Submission has already been reviewed". A rejection needs a comment of at least 3 characters.

**Indexes**

| Collection | Index | Purpose |
|---|---|---|
| `users` | `{ email: 1 }` unique | no duplicate accounts; fast login lookup |
| `submissions` | `{ contributor: 1, createdAt: -1 }` | contributor dashboard ("my submissions", newest first) |
| `submissions` | `{ status: 1, createdAt: -1 }` | reviewer dashboard filtered by status |
| `audit_logs` | `{ submission: 1, timestamp: 1 }` | the trail of one submission in order |

---

## Check the relations yourself

Open `mongosh` with your connection string, then run `use submission_review`.

**Follow a reference by hand (two queries):** a submission, then its contributor.

```js
const s = db.submissions.findOne({}, { contributor: 1, title: 1 })
db.users.findOne({ _id: s.contributor }, { _id: 0, name: 1, email: 1, role: 1 })
```

**Follow it with `$lookup` (one query, the "join"):**

```js
db.submissions.aggregate([
  { $lookup: { from: "users", localField: "contributor", foreignField: "_id", as: "c" } },
  { $project: { _id: 0, title: 1, status: 1, resubmissionCount: 1, contributor: { $first: "$c.name" } } }
])
```

**One-to-many from the "one" side:** how many submissions each contributor has made.

```js
db.users.aggregate([
  { $match: { role: "CONTRIBUTOR" } },
  { $lookup: { from: "submissions", localField: "_id", foreignField: "contributor", as: "subs" } },
  { $project: { _id: 0, name: 1, submissions: { $size: "$subs" } } },
  { $sort: { submissions: -1 } }
])
```

**Prove the business rule holds:** this must return nothing.

```js
db.submissions.find({ resubmissionCount: { $gt: 2 } })
```

**See blocked attempts:**

```js
db.audit_logs.find({ action: "BLOCKED" }, { _id: 0, submission: 1, performedBy: 1, timestamp: 1 }).sort({ timestamp: -1 })
```

**Integrity check, no broken references:** every `contributor` must exist in `users`.

```js
db.submissions.aggregate([
  { $lookup: { from: "users", localField: "contributor", foreignField: "_id", as: "u" } },
  { $match: { u: { $size: 0 } } },
  { $count: "brokenContributorLinks" }
])
```

No output means there are no broken links. MongoDB does not enforce foreign keys the way SQL does, so checks like this and careful API code keep references correct. That is also why users are deactivated with `isActive: false` rather than deleted.
