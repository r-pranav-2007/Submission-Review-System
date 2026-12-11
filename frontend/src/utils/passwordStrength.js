// A hint only: how hard a password looks to guess, from its length and the
// kinds of character in it. The rules for accepting one are elsewhere.
export function passwordStrength(password) {
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z\d]/].filter((kind) => kind.test(password)).length
  if (password.length >= 10 && kinds >= 3) return { level: 3, label: 'Strong' }
  if (password.length >= 8 && kinds >= 2) return { level: 2, label: 'Fair' }
  return { level: 1, label: 'Weak' }
}
