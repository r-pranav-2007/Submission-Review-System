// The landing page's sections, as linked from the header and the footer.
export const SECTIONS = {
  features: { id: 'features', label: 'Overview' },
  how: { id: 'how-it-works', label: 'How it works' },
  roles: { id: 'roles', label: 'Roles' },
  rule: { id: 'rule', label: 'The resubmission rule' },
}

export const sectionPath = (section) => `/#${section.id}`
