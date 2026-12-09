/**
 * Status configuration and utility helpers for NMC Civic Portal Mobile.
 */
import { colors } from '../theme'

export const statusConfig = {
  Submitted: {
    label: 'Submitted',
    emoji: '📥',
    color: colors.statusBlue,
    bg: colors.statusBlueBg,
    progress: 15,
    description: 'Complaint registered and awaiting department triage',
  },
  'Under Review': {
    label: 'Under Review',
    emoji: '🔍',
    color: colors.statusAmber,
    bg: colors.statusAmberBg,
    progress: 35,
    description: 'NMC engineers verifying complaint and planning dispatch',
  },
  Assigned: {
    label: 'Assigned',
    emoji: '👷',
    color: colors.statusBlue,
    bg: colors.statusBlueBg,
    progress: 55,
    description: 'Work order assigned to field repair technician',
  },
  'In Progress': {
    label: 'In Progress',
    emoji: '⚡',
    color: colors.statusPurple,
    bg: colors.statusPurpleBg,
    progress: 75,
    description: 'Ground team currently executing on-site resolution',
  },
  Resolved: {
    label: 'Resolved (Pending Confirm)',
    emoji: '✅',
    color: colors.statusEmerald,
    bg: colors.statusEmeraldBg,
    progress: 95,
    description: 'Work completed. Awaiting citizen confirmation',
  },
  Closed: {
    label: 'Closed',
    emoji: '🏆',
    color: colors.statusEmerald,
    bg: colors.statusEmeraldBg,
    progress: 100,
    description: 'Complaint successfully resolved and citizen verified',
  },
  Reopened: {
    label: 'Reopened',
    emoji: '🔄',
    color: colors.statusAmber,
    bg: colors.statusAmberBg,
    progress: 30,
    description: 'Citizen requested rework with additional feedback',
  },
  Rejected: {
    label: 'Rejected',
    emoji: '⛔',
    color: colors.statusDanger,
    bg: colors.statusDangerBg,
    progress: null,
    description: 'Complaint duplicate, outside jurisdiction, or invalid',
  },
}

export const ACTIVE_STATUSES = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Reopened']
export const COMPLETED_STATUSES = ['Resolved', 'Closed', 'Rejected']

export const PRIORITY_CONFIG = {
  Normal:   { label: 'Normal', color: '#059669', bg: '#ecfdf5' },
  High:     { label: 'High Priority', color: '#ea580c', bg: '#ffedd5' },
  Critical: { label: 'Urgent Hazard', color: '#dc2626', bg: '#fee2e2' },
}

export function getStatusConfig(status) {
  return statusConfig[status] || {
    label: status || 'Unknown',
    emoji: '📋',
    color: colors.statusBlue,
    bg: colors.statusBlueBg,
    progress: null,
    description: '',
  }
}

export function formatComplaintId(id) {
  if (!id) return 'NMC---------'
  return `NMC-${id.slice(-8).toUpperCase()}`
}

export function formatDate(date) {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(date) {
  if (!date) return ''
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeAgo(date) {
  if (!date) return ''
  const diff = Math.max(0, Date.now() - new Date(date).getTime())
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(date)
}

export function formatRole(role) {
  const map = {
    citizen: 'Citizen Resident',
    staff: 'Department Staff Officer',
    field_worker: 'Field Operations Worker',
    admin: 'Municipal Administrator',
  }
  return map[role] || role
}
