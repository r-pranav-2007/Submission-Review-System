import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SECTIONS, sectionPath } from '../utils/sections.js'
import ApiStatus from './ApiStatus.jsx'
import LogoMark from './LogoMark.jsx'

const REPO_URL = 'https://github.com/r-pranav-2007/Submission-Review-System'
const YEAR = new Date().getFullYear()

const PROJECT_LINKS = [
  { label: 'Source on GitHub', href: REPO_URL },
  { label: 'Documentation', href: `${REPO_URL}/blob/main/README.md` },
  { label: 'Database design', href: `${REPO_URL}/blob/main/docs/collection-diagram.md` },
]

const TECH = ['React', 'Express', 'MongoDB', 'Node.js']

// The footer of the pages for visitors who are not signed in.
export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer-inner">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand">
              <LogoMark size={28} />
              <span>Submission Review</span>
            </Link>
            <p>
              A MERN app where contributors submit work and reviewers decide — with a clear
              2-resubmission rule.
            </p>
            <ApiStatus />
          </div>
          <nav aria-labelledby="footer-product">
            <h2 id="footer-product">Product</h2>
            <ul>
              {Object.values(SECTIONS).map((section) => (
                <li key={section.id}>
                  <Link to={sectionPath(section)}>{section.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-start">
            <h2 id="footer-start">Get started</h2>
            <ul>
              <li>
                <Link to="/login">Sign in</Link>
              </li>
              <li>
                <Link to="/register">Create account</Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-project">
            <h2 id="footer-project">Project</h2>
            <ul>
              {PROJECT_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                    <ExternalLink size={13} aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>© {YEAR} Pranav. All rights reserved. · Submission Review Management System</p>
          <div className="footer-tech">
            <span>Built with</span>
            <ul>
              {TECH.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
