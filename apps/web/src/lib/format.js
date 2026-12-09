/**
 * Formatting helpers.
 */

/**
 * Format a Date or ISO string into a human-readable string.
 */
export function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Format a Date or ISO string into a relative-time string (e.g., "3h ago").
 */
export function timeAgo(date) {
  if (!date) return ''
  const now = Date.now()
  const then = new Date(date).getTime()
  const diff = Math.max(0, now - then)

  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`

  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`

  return formatDate(date)
}

/**
 * Capitalize first letter of a string.
 */
export function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Format a role string for display.
 */
export function formatRole(role) {
  const map = {
    citizen: 'Citizen',
    staff: 'Department Staff',
    field_worker: 'Field Worker',
    admin: 'Administrator',
  }
  return map[role] || capitalize(role)
}
