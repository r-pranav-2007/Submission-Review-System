// Mirrors the backend's contentRules; the backend trims before checking lengths.
export const LIMITS = {
  title: { min: 3, max: 120 },
  description: { min: 10, max: 5000 },
  category: { max: 50 },
}

const lengthError = (label, value, { min, max }) => {
  if (!value) return `${label} is required`
  if (value.length < min || value.length > max) return `${label} must be ${min} to ${max} characters`
  return undefined
}

export function validateSubmission({ title, description, category }) {
  const errors = {
    title: lengthError('Title', title.trim(), LIMITS.title),
    description: lengthError('Description', description.trim(), LIMITS.description),
    category:
      category.trim().length > LIMITS.category.max
        ? `Category must be at most ${LIMITS.category.max} characters`
        : undefined,
  }
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message))
}
