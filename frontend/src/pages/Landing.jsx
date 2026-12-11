import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Database,
  ExternalLink,
  FilePen,
  GitCompareArrows,
  Lock,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import HeroIllustration from '../components/illustrations/HeroIllustration.jsx'
import Reveal from '../components/Reveal.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { MAX_RESUBMISSIONS } from '../utils/submissions.js'

const REPO_URL = 'https://github.com/r-pranav-2007/Submission-Review-System'

const STEPS = [
  {
    icon: FilePen,
    title: 'Submit',
    text: 'Contributors send an entry with a title, a description and an optional category.',
  },
  {
    icon: ClipboardCheck,
    title: 'Review',
    text: 'Reviewers approve it, or reject it with a comment that explains what to change.',
  },
  {
    icon: RotateCcw,
    title: 'Resubmit',
    text: `A rejected entry can be edited and sent again, up to ${MAX_RESUBMISSIONS} times.`,
  },
]

const ROLES = [
  {
    icon: UserRound,
    title: 'Contributor',
    text: 'Submits work and improves it based on feedback.',
    can: [
      'Create new submissions',
      'Track the status of every entry',
      'Read the reviewer’s comments',
      `Edit and resubmit a rejected entry (up to ${MAX_RESUBMISSIONS} times)`,
      'See the full history of every version',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Reviewer',
    text: 'Decides on submissions and explains the decision.',
    can: [
      'See every submission, filtered by status',
      'Approve entries, with an optional comment',
      'Reject entries with a required comment',
      'Open the details and history of any entry',
      'Get warned when an entry changed while it was open',
    ],
  },
]

const VERSIONS = [
  { label: 'v1', title: 'Original', note: 'Submitted' },
  { label: 'v2', title: 'Resubmission 1', note: 'After rejection' },
  { label: 'v3', title: 'Resubmission 2', note: 'Last allowed' },
  { title: '4th attempt', note: 'Blocked by the server (400)', blocked: true },
]

const PROOFS = [
  { icon: Database, text: 'Atomic database update' },
  { icon: ScrollText, text: 'Audit-logged attempts' },
  { icon: GitCompareArrows, text: '409 on conflicts' },
]

export default function Landing() {
  usePageTitle()

  return (
    <div className="landing">
      <div className="hero-bg" aria-hidden="true">
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
      </div>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-text">
          <p className="eyebrow">Submission review, made simple</p>
          <h1 id="hero-title">
            Submit, review, and track — with <span className="gradient-text">clear rules</span>.
          </h1>
          <p className="hero-subtitle">
            Contributors submit their work, reviewers approve or reject it with feedback, and every
            rejected entry can be improved and sent again. Every version and every decision is kept.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="button button-large button-cta">
              Get started
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/login" className="button button-glass button-large">
              Sign in
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <HeroIllustration />
          {/* Decorative previews of the app's own status labels. */}
          <div aria-hidden="true">
            <span className="hero-chip hero-chip-approved">
              <Check size={15} strokeWidth={3} /> Approved
            </span>
            <span className="hero-chip hero-chip-resubmitted">
              <RotateCcw size={15} strokeWidth={2.5} /> Resubmitted 1/{MAX_RESUBMISSIONS}
            </span>
          </div>
        </div>
      </section>

      <section className="landing-section" aria-labelledby="how-title">
        <Reveal className="section-head">
          <p className="eyebrow">How it works</p>
          <h2 id="how-title">Three steps from draft to decision</h2>
        </Reveal>
        <ol className="steps">
          {STEPS.map((step, index) => (
            <Reveal as="li" key={step.title} className="step" delay={index * 100}>
              <span className="step-number">
                <span className="sr-only">Step </span>
                {index + 1}
              </span>
              <h3>
                <step.icon size={20} aria-hidden="true" />
                {step.title}
              </h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="landing-section" aria-labelledby="roles-title">
        <Reveal className="section-head">
          <p className="eyebrow">Roles</p>
          <h2 id="roles-title">Two roles, clear permissions</h2>
        </Reveal>
        <div className="roles">
          {ROLES.map((role, index) => (
            <Reveal as="article" key={role.title} className="role-card" delay={index * 120}>
              <div className="role-card-head">
                <span className="step-icon">
                  <role.icon size={22} aria-hidden="true" />
                </span>
                <div>
                  <h3>{role.title}</h3>
                  <p>{role.text}</p>
                </div>
              </div>
              <ul className="check-list">
                {role.can.map((item) => (
                  <li key={item}>
                    <Check size={16} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal as="section" className="rule-card" aria-labelledby="rule-title">
        <div className="rule-text">
          <span className="rule-badge">
            <Lock size={15} aria-hidden="true" />
            {MAX_RESUBMISSIONS} resubmissions max
          </span>
          <h2 id="rule-title">Up to {MAX_RESUBMISSIONS} resubmissions per entry, enforced on the server</h2>
          <p>
            The limit is checked inside a single atomic database update, so it holds even when two
            requests arrive at the same moment. Blocked attempts are written to the audit log.
          </p>
          <ul className="proof-chips">
            {PROOFS.map((proof) => (
              <li key={proof.text}>
                <proof.icon size={15} aria-hidden="true" />
                {proof.text}
              </li>
            ))}
          </ul>
        </div>
        <ol className="version-timeline" aria-label="Versions of one entry">
          {VERSIONS.map((version, index) => (
            <Reveal
              as="li"
              key={version.title}
              className={version.blocked ? 'is-blocked' : ''}
              delay={index * 180}
            >
              <span className="version-marker">
                {version.blocked ? <Lock size={16} aria-hidden="true" /> : version.label}
              </span>
              <div>
                <p className="version-title">
                  {version.title}
                  {version.blocked && <span className="version-tag-blocked">Blocked</span>}
                </p>
                <p className="version-note">{version.note}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Reveal>

      <footer className="landing-footer">
        <span>Submission Review Management System</span>
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          Source on GitHub
          <ExternalLink size={14} aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </footer>
    </div>
  )
}
