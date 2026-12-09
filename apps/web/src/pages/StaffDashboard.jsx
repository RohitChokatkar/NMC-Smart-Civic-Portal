import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import * as complaintsApi from '../api/complaints'
import * as usersApi from '../api/users'
import { getStatusConfig, formatComplaintId, ACTIVE_STATUSES, COMPLETED_STATUSES } from '../lib/status'
import { timeAgo } from '../lib/format'

export default function StaffDashboard() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [assignModalComplaint, setAssignModalComplaint] = useState(null)
  const [selectedWorker, setSelectedWorker] = useState('')
  const [assignNote, setAssignNote] = useState('')
  const [assignError, setAssignError] = useState('')

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['staff-complaints'],
    queryFn: () => complaintsApi.getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const { data: fieldWorkers = [] } = useQuery({
    queryKey: ['field-workers'],
    queryFn: () => usersApi.getFieldWorkers(),
    select: (res) => res.data?.users || [],
  })

  const assignMutation = useMutation({
    mutationFn: ({ id, fieldWorkerId, note }) => complaintsApi.assignComplaint(id, { fieldWorkerId, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-complaints'] })
      setAssignModalComplaint(null)
      setSelectedWorker('')
      setAssignNote('')
      setAssignError('')
    },
    onError: (err) => {
      setAssignError(err.response?.data?.message || err.message || 'Failed to assign complaint')
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status, note }) => complaintsApi.updateStatus(id, { status, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-complaints'] })
    },
  })

  const underReview = complaints.filter((c) => c.status === 'Submitted' || c.status === 'Under Review' || c.status === 'Reopened')
  const assigned = complaints.filter((c) => c.status === 'Assigned')
  const inProgress = complaints.filter((c) => c.status === 'In Progress')
  const resolved = complaints.filter((c) => COMPLETED_STATUSES.includes(c.status))

  const handleAssignSubmit = async (e) => {
    e.preventDefault()
    if (!selectedWorker) {
      setAssignError('Please select a field worker.')
      return
    }
    setAssignError('')
    try {
      if (assignModalComplaint.status === 'Submitted') {
        await complaintsApi.updateStatus(assignModalComplaint._id, {
          status: 'Under Review',
          note: 'Accepted for review prior to dispatch',
        })
      }
      assignMutation.mutate({
        id: assignModalComplaint._id,
        fieldWorkerId: selectedWorker,
        note: assignNote || undefined,
      })
    } catch (err) {
      setAssignError(err.response?.data?.message || err.message || 'Failed to update status before dispatch')
    }
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-10 sm:space-y-12">
      {/* Header with Generous Typography Gaps */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-4 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
              DIVISION DISPATCH CONSOLE
            </span>
            <span className="text-xs font-semibold text-slate-500">• {user?.name}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Department Triage & Action Console
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Review resident complaints, inspect on-site photographic evidence, assign field crews, and monitor resolution timelines.
          </p>
        </div>

        <Link
          to="/staff/queue"
          className="h-12 px-6 bg-secondary text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-md shadow-blue-600/20 shrink-0 w-fit hover:scale-102"
        >
          <span className="material-symbols-outlined text-xl">view_list</span>
          <span>Full Triage Queue ({complaints.length})</span>
        </Link>
      </div>

      {/* KPI Cards with Spacious Padding */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-6">
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-2 hover:shadow-md transition-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Needs Review</span>
          <div className="text-3xl sm:text-4xl font-extrabold text-amber-600">{underReview.length}</div>
          <p className="text-xs text-slate-500 leading-relaxed">Awaiting triage/worker</p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-2 hover:shadow-md transition-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Assigned</span>
          <div className="text-3xl sm:text-4xl font-extrabold text-blue-600">{assigned.length}</div>
          <p className="text-xs text-slate-500 leading-relaxed">Dispatched to crew</p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-2 hover:shadow-md transition-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">In Progress</span>
          <div className="text-3xl sm:text-4xl font-extrabold text-indigo-600">{inProgress.length}</div>
          <p className="text-xs text-slate-500 leading-relaxed">Crew actively on site</p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-2 hover:shadow-md transition-shadow">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Resolved / Closed</span>
          <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600">{resolved.length}</div>
          <p className="text-xs text-slate-500 leading-relaxed">Successfully closed</p>
        </div>
      </div>

      {/* Section: Priority Triage Required */}
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <h2 className="font-extrabold text-xl text-slate-900 flex items-center gap-2.5">
              <span className="material-symbols-outlined text-amber-600 text-2xl">assignment_late</span>
              <span>Grievances Requiring Immediate Action</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Review and assign available field workers or transition to active work orders
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 w-fit">
            {underReview.length} pending review
          </span>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <span className="material-symbols-outlined text-3xl text-secondary animate-spin">progress_activity</span>
          </div>
        ) : underReview.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-3xl">task_alt</span>
            </div>
            <p className="text-lg font-bold text-slate-800">Queue is all clear!</p>
            <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
              No incoming grievances are currently waiting for triage. All items have been assigned.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {underReview.map((c) => {
              const cfg = getStatusConfig(c.status)
              return (
                <div
                  key={c._id}
                  className="p-6 sm:p-7 rounded-3xl border border-slate-200/90 hover:border-secondary transition-all bg-slate-50/50 hover:bg-white shadow-sm flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-secondary bg-sky-50 px-3 py-1 rounded-lg">
                        {formatComplaintId(c._id)}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cfg.badgeClass}`}>
                        {cfg.label}
                      </span>
                    </div>

                    <div className="flex gap-4 items-start">
                      {c.imageUrl && (
                        <div className="w-24 h-20 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 relative">
                          <img src={c.imageUrl} alt="Issue photo" className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <h3 className="font-bold text-base text-slate-900 line-clamp-1 leading-snug">{c.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                          {c.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                      <span className="material-symbols-outlined text-sm text-secondary">location_on</span>
                      <span className="truncate">{c.address || c.landmark || 'Nagpur Central'}</span>
                      <span>•</span>
                      <span>{timeAgo(c.createdAt)}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between gap-3">
                    <Link
                      to={`/requests/${c._id}`}
                      className="text-xs font-bold text-slate-600 hover:text-secondary flex items-center gap-1"
                    >
                      <span>Inspect Details</span>
                      <span className="material-symbols-outlined text-sm">east</span>
                    </Link>

                    <div className="flex items-center gap-2">
                      {c.status === 'Submitted' && (
                        <button
                          onClick={() => statusMutation.mutate({ id: c._id, status: 'Under Review', note: 'Staff accepted complaint for review' })}
                          className="px-3.5 py-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          Accept
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setAssignModalComplaint(c)
                          setAssignError('')
                        }}
                        className="px-4 py-2 text-xs font-bold bg-secondary text-white rounded-xl hover:bg-blue-600 transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-base">person_add</span>
                        <span>Assign Worker</span>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Modal for Assigning Field Worker */}
      {assignModalComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-outline-variant">
              <div>
                <h2 className="text-base font-bold text-on-surface">Dispatch Field Crew</h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Assign complaint <strong className="text-secondary">{formatComplaintId(assignModalComplaint._id)}</strong>
                </p>
              </div>
              <button
                onClick={() => setAssignModalComplaint(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {assignError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium border border-red-200">
                {assignError}
              </div>
            )}

            <form onSubmit={handleAssignSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Issue Title</label>
                <div className="p-2.5 bg-surface-container-low rounded-lg text-xs font-semibold text-on-surface">
                  {assignModalComplaint.title}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Select Field Worker *</label>
                <select
                  required
                  value={selectedWorker}
                  onChange={(e) => setSelectedWorker(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                >
                  <option value="">Choose worker...</option>
                  {fieldWorkers.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name} ({w.phone || w.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Dispatch Instructions / Note</label>
                <textarea
                  rows="2"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="e.g. Inspect pipeline leak near water tank; carry repair valve kit..."
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setAssignModalComplaint(null)}
                  className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignMutation.isPending}
                  className="px-5 py-2 text-xs font-semibold bg-secondary text-on-secondary rounded-lg hover:bg-secondary/90 transition-colors shadow-sm disabled:opacity-50"
                >
                  {assignMutation.isPending ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
