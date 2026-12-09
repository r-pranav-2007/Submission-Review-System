const LABELS = { CONTRIBUTOR: 'Contributor', REVIEWER: 'Reviewer' }

export default function RoleBadge({ role }) {
  return <span className={`badge badge-role badge-${role.toLowerCase()}`}>{LABELS[role] ?? role}</span>
}
