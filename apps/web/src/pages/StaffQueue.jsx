import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as complaintsApi from '../api/complaints'
import * as usersApi from '../api/users'
import { getStatusConfig, formatComplaintId } from '../lib/status'
import { timeAgo } from '../lib/format'

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'Submitted', label: 'Submitted' },
  { id: 'Under Review', label: 'Under Review' },
  { id: 'Assigned', label: 'Assigned' },
  { id: 'In Progress', label: 'In Progress' },
  { id: 'Resolved', label: 'Resolved' },
]

export default function StaffQueue() {
  const queryClient = useQueryClient()
  const [currentTab, setCurrentTab] = useState('all')
  const [search, setSearch] = useState('')
  const [assignModal, setAssignModal] = useState(null)
  const [selectedWorker, setSelectedWorker] = useState('')
  const [assignNote, setAssignNote] = useState('')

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
      setAssignModal(null)
      setSelectedWorker('')
      setAssignNote('')
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status, note }) => complaintsApi.updateStatus(id, { status, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-complaints'] })
    },
  })

  const filtered = complaints.filter((c) => {
    const matchStatus = currentTab === 'all' || c.status === currentTab
    const matchSearch =
      !search ||
      c.title?.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase()) ||
      c.address?.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-4 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
              DIVISIONAL TRIAGE
            </span>
            <span className="text-xs font-semibold text-slate-500">• Nagpur Operations Queue</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Department Triage Queue
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Track, update status, and assign field operations for all incoming divisional reports
          </p>
        </div>

        <Link
          to="/staff"
          className="text-xs sm:text-sm font-bold text-secondary hover:text-blue-700 flex items-center gap-1.5 shrink-0"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>Back to Dispatch Console</span>
        </Link>
      </div>

      {/* Tabs and Search Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const count = tab.id === 'all' ? complaints.length : complaints.filter((c) => c.status === tab.id).length
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  currentTab === tab.id
                    ? 'bg-secondary text-white shadow-md shadow-blue-500/20'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                  currentTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative min-w-[280px]">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
            search
          </span>
          <input
            type="text"
            placeholder="Search queue by title, area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-4 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 placeholder:text-slate-400 transition-all"
          />
        </div>
      </div>

      {/* Queue Table */}
      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <span className="material-symbols-outlined text-3xl text-secondary animate-spin">progress_activity</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-14 text-center border border-slate-200/90 shadow-sm space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
            <span className="material-symbols-outlined text-3xl">inbox</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800">No complaints found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            There are no municipal records matching your selected filter.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">Ref ID</th>
                  <th className="py-4 px-6">Complaint Details</th>
                  <th className="py-4 px-6 hidden md:table-cell">Priority</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 hidden sm:table-cell">Assigned Worker</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => {
                  const cfg = getStatusConfig(c.status)
                  return (
                    <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4.5 px-6 font-mono font-bold text-secondary text-xs">
                        <Link to={`/requests/${c._id}`} className="hover:underline">
                          {formatComplaintId(c._id)}
                        </Link>
                      </td>
                      <td className="py-4.5 px-6 max-w-sm">
                        <Link to={`/requests/${c._id}`} className="block hover:text-secondary group">
                          <span className="font-bold text-slate-800 block line-clamp-1 group-hover:text-secondary transition-colors">
                            {c.title}
                          </span>
                          <span className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {c.address || c.landmark || c.category?.name} • {timeAgo(c.createdAt)}
                          </span>
                        </Link>
                      </td>
                      <td className="py-4.5 px-6 hidden md:table-cell">
                        <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-bold ${
                          c.priority === 'Urgent'
                            ? 'bg-rose-100 text-rose-800'
                            : c.priority === 'High'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          {c.priority || 'Normal'}
                        </span>
                      </td>
                      <td className="py-4.5 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${cfg.badgeClass}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {cfg.label}
                        </span>
                      </td>
                      <td className="py-4.5 px-6 hidden sm:table-cell text-xs text-slate-600">
                        {c.assignedFieldWorker?.name ? (
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-base text-secondary">engineering</span>
                            <span className="font-bold text-slate-800">{c.assignedFieldWorker.name}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-4.5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {['Submitted', 'Under Review', 'Reopened'].includes(c.status) && (
                            <button
                              onClick={() => setAssignModal(c)}
                              className="px-3.5 py-1.5 text-xs font-bold bg-secondary text-white rounded-xl hover:bg-blue-600 transition-all shadow-xs cursor-pointer"
                            >
                              Assign
                            </button>
                          )}
                          <Link
                            to={`/requests/${c._id}`}
                            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                            title="View Details"
                          >
                            <span className="material-symbols-outlined text-lg">visibility</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assignment Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-outline-variant">
              <div>
                <h2 className="text-base font-bold text-on-surface">Assign Field Worker</h2>
                <span className="text-xs text-on-surface-variant font-mono">
                  {formatComplaintId(assignModal._id)}
                </span>
              </div>
              <button
                onClick={() => setAssignModal(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            <div className="mb-4 p-3 bg-surface-container-low rounded-lg text-xs">
              <span className="font-semibold block text-on-surface mb-0.5">{assignModal.title}</span>
              <span className="text-on-surface-variant">{assignModal.address || assignModal.landmark}</span>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Choose Field Crew *</label>
                <select
                  value={selectedWorker}
                  onChange={(e) => setSelectedWorker(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                >
                  <option value="">Select available worker...</option>
                  {fieldWorkers.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name} ({w.phone || w.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Special Instructions</label>
                <textarea
                  rows="2"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="Notes for the field worker..."
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-outline-variant">
                <button
                  onClick={() => setAssignModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  disabled={!selectedWorker || assignMutation.isPending}
                  onClick={async () => {
                    try {
                      if (assignModal.status === 'Submitted') {
                        await complaintsApi.updateStatus(assignModal._id, {
                          status: 'Under Review',
                          note: 'Accepted for review prior to dispatch',
                        })
                      }
                      assignMutation.mutate({
                        id: assignModal._id,
                        fieldWorkerId: selectedWorker,
                        note: assignNote || undefined,
                      })
                    } catch (err) {
                      console.error('Auto-accept error:', err)
                    }
                  }}
                  className="px-5 py-2 text-xs font-semibold bg-secondary text-on-secondary rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50"
                >
                  {assignMutation.isPending ? 'Assigning...' : 'Dispatch'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
