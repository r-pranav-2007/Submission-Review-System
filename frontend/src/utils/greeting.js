// A greeting for the time of day, e.g. { text: 'Good morning', emoji: '👋' }.
export function greetingFor(date) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return { text: 'Good morning', emoji: '👋' }
  if (hour >= 12 && hour < 17) return { text: 'Good afternoon', emoji: '☀️' }
  return { text: 'Good evening', emoji: '🌙' }
}
