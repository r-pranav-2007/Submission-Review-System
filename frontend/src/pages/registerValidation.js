// Mirrors backend/validators/authValidators.js. The backend remains the authority.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validateRegistration = ({ name, email, password, confirmPassword }) => {
  const errors = {}
  const trimmedName = name.trim()

  if (trimmedName.length < 2 || trimmedName.length > 50) {
    errors.name = 'Name must be 2 to 50 characters'
  }
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'A valid email is required'
  if (password.length < 6) errors.password = 'Password must be at least 6 characters'
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match'

  return errors
}
