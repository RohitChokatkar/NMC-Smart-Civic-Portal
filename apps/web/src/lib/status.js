/**
 * Complaint status → label, icon, colour, and progress-bar value.
 * Every badge shows an icon AND text — never colour alone (accessibility).
 */

const statusConfig = {
  Submitted: {
    label: 'Submitted',
    icon: 'schedule_send',
    color: 'blue',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
    progress: 10,
  },
  'Under Review': {
    label: 'Under Review',
    icon: 'rate_review',
    color: 'amber',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
    progress: 25,
  },
  Assigned: {
    label: 'Assigned',
    icon: 'engineering',
    color: 'indigo',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
    badgeClass: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    progress: 45,
  },
  'In Progress': {
    label: 'In Progress',
    icon: 'construction',
    color: 'blue',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
    progress: 70,
  },
  Resolved: {
    label: 'Resolved',
    icon: 'task_alt',
    color: 'emerald',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    progress: 100,
  },
  Closed: {
    label: 'Closed',
    icon: 'check_circle',
    color: 'emerald',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    progress: 100,
  },
  Reopened: {
    label: 'Reopened',
    icon: 'refresh',
    color: 'amber',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
    progress: 25,
  },
  Rejected: {
    label: 'Rejected',
    icon: 'block',
    color: 'danger',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    badgeClass: 'bg-red-50 text-red-700 border border-red-200',
    progress: null,
  },
}

/** Active statuses (shown in the "Active" tab). */
export const ACTIVE_STATUSES = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Reopened']

/** Completed statuses (shown in the "Completed" tab). */
export const COMPLETED_STATUSES = ['Resolved', 'Closed', 'Rejected']

/**
 * Get config for a status string. Returns a safe fallback for unknown values.
 */
export function getStatusConfig(status) {
  return statusConfig[status] || {
    label: status || 'Unknown',
    icon: 'help',
    color: 'blue',
    bgClass: 'bg-blue-50',
    textClass: 'text-blue-700',
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
    progress: null,
  }
}

/**
 * Format a complaint's display ID as NMC-XXXXXXXX (last 8 chars of _id, uppercased).
 */
export function formatComplaintId(id) {
  if (!id) return 'NMC---------'
  return `NMC-${id.slice(-8).toUpperCase()}`
}

export default statusConfig
