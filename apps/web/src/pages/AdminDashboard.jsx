import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import * as complaintsApi from '../api/complaints'
import * as departmentsApi from '../api/departments'
import { getStatusConfig, formatComplaintId, ACTIVE_STATUSES, COMPLETED_STATUSES } from '../lib/status'
import { timeAgo, formatDate } from '../lib/format'

export default function AdminDashboard() {
  const [selectedDept, setSelectedDept] = useState('all')

  const { data: complaints = [], isLoading: loadingComplaints } = useQuery({
    queryKey: ['admin-complaints'],
    queryFn: () => complaintsApi.getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getDepartments(),
    select: (res) => res.data?.departments || [],
  })

  const filtered = selectedDept === 'all'
    ? complaints
    : complaints.filter((c) => c.assignedDepartment?._id === selectedDept || c.assignedDepartment === selectedDept)

  const total = complaints.length
  const active = complaints.filter((c) => ACTIVE_STATUSES.includes(c.status)).length
  const completed = complaints.filter((c) => COMPLETED_STATUSES.includes(c.status)).length
  const needsAction = complaints.filter((c) => ['Submitted', 'Under Review', 'Reopened'].includes(c.status)).length
  const urgent = complaints.filter((c) => c.priority === 'Urgent' && c.status !== 'Closed').length

  const resolutionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-10 sm:space-y-12">
      {/* Header with quick action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pb-4 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-white shadow-xs">
              MUNICIPAL ADMINISTRATION
            </span>
            <span className="text-xs font-semibold text-slate-500">• Nagpur City Command Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Civic Operations & Grievance Overview
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Real-time status of civic complaints, departmental SLAs, and municipal workforce
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/users"
            className="h-12 px-5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-xl">person_add</span>
            Add Staff
          </Link>
          <Link
            to="/report"
            className="h-12 px-5 bg-secondary text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-md shadow-blue-500/20"
          >
            <span className="material-symbols-outlined text-xl">add_circle</span>
            Lodge Issue
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-5 sm:gap-6">
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-secondary">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Complaints</span>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-secondary flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">folder</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-slate-900">{total}</div>
            <div className="text-xs text-slate-500">City-wide all time</div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-blue-600">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">In Progress</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">construction</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-blue-600">{active}</div>
            <div className="text-xs text-slate-500">Active field work</div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Triage</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">pending_actions</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-amber-600">{needsAction}</div>
            <div className="text-xs text-slate-500">Needs review/assign</div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Resolved</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">task_alt</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-emerald-600">{completed}</div>
            <div className="text-xs text-emerald-700 font-bold">{resolutionRate}% resolution rate</div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-rose-200 bg-rose-50/30 shadow-sm flex flex-col justify-between space-y-4 col-span-2 sm:col-span-1 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-rose-600">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">Urgent Hazards</span>
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">emergency</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl sm:text-4xl font-black text-rose-600">{urgent}</div>
            <div className="text-xs text-rose-600 font-semibold">Priority response</div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section: Department Distribution & Recent Complaints */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (1 col): Departments Quick Status */}
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <span className="material-symbols-outlined text-secondary">domain</span>
              <span>Department Workload</span>
            </h2>
            <Link to="/admin/departments" className="text-xs text-secondary hover:underline font-bold">
              Manage
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {departments.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">Loading departments...</p>
            ) : (
              departments.map((dept) => {
                const count = complaints.filter(
                  (c) => c.assignedDepartment?._id === dept._id || c.assignedDepartment === dept._id
                ).length
                const activeCount = complaints.filter(
                  (c) => (c.assignedDepartment?._id === dept._id || c.assignedDepartment === dept._id) &&
                    ACTIVE_STATUSES.includes(c.status)
                ).length

                return (
                  <button
                    key={dept._id}
                    onClick={() => setSelectedDept(selectedDept === dept._id ? 'all' : dept._id)}
                    className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      selectedDept === dept._id
                        ? 'border-secondary bg-sky-50/70 ring-2 ring-secondary/30'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-sm text-slate-800 line-clamp-1">{dept.name}</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {count} total
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{dept.contactEmail || 'Municipal Ward Team'}</span>
                      <span className="text-secondary font-bold">{activeCount} active</span>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </div>

        {/* Right Column (2 cols): Complaints Table with Filter */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">inbox</span>
                  Recent City Grievances
                </h2>
                <span className="text-xs text-slate-500">
                  {selectedDept === 'all' ? 'All municipal departments' : 'Filtered by selected department'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {selectedDept !== 'all' && (
                  <button
                    onClick={() => setSelectedDept('all')}
                    className="text-xs text-secondary hover:underline font-bold cursor-pointer"
                  >
                    Clear Filter
                  </button>
                )}
                <Link
                  to="/requests"
                  className="text-xs text-secondary hover:underline font-bold flex items-center gap-1"
                >
                  View All Complaints
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {loadingComplaints ? (
              <div className="flex justify-center items-center py-16">
                <span className="material-symbols-outlined text-3xl text-secondary animate-spin">progress_activity</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <span className="material-symbols-outlined text-4xl text-slate-300 block">inbox</span>
                <p className="text-sm font-bold text-slate-800">No complaints found</p>
                <p className="text-xs text-slate-500">No active reports matching current filter</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-wider">
                      <th className="py-3.5 px-3">ID</th>
                      <th className="py-3.5 px-3">Issue</th>
                      <th className="py-3.5 px-3 hidden sm:table-cell">Department</th>
                      <th className="py-3.5 px-3">Status</th>
                      <th className="py-3.5 px-3 text-right">Filed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.slice(0, 8).map((c) => {
                      const cfg = getStatusConfig(c.status)
                      return (
                        <tr key={c._id} className="hover:bg-slate-50/80 transition-colors group">
                          <td className="py-4 px-3 font-mono text-xs font-bold text-secondary">
                            <Link to={`/requests/${c._id}`} className="hover:underline">
                              {formatComplaintId(c._id)}
                            </Link>
                          </td>
                          <td className="py-4 px-3">
                            <Link to={`/requests/${c._id}`} className="block group-hover:text-secondary transition-colors">
                              <span className="font-bold text-slate-800 block line-clamp-1">{c.title}</span>
                              <span className="text-xs text-slate-500 line-clamp-1">
                                {c.address || c.landmark || c.category?.name || 'Nagpur Central'}
                              </span>
                            </Link>
                          </td>
                          <td className="py-4 px-3 hidden sm:table-cell text-slate-600 text-xs font-medium">
                            {c.assignedDepartment?.name || 'General Municipal'}
                          </td>
                          <td className="py-4 px-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.badgeClass}`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {cfg.label}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-right text-xs text-slate-400 whitespace-nowrap">
                            {timeAgo(c.createdAt)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Showing top {Math.min(filtered.length, 8)} of {filtered.length} issues</span>
            <Link to="/requests" className="text-secondary font-bold hover:underline">
              Inspect entire registry →
            </Link>
          </div>
        </div>
      </div>

      {/* Admin Quick Modules Navigation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Link
          to="/admin/users"
          className="p-6 bg-white rounded-3xl border border-slate-200/90 hover:border-secondary hover:shadow-xl transition-all flex items-center gap-5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
            <span className="material-symbols-outlined text-2xl">people</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm sm:text-base text-slate-800 group-hover:text-secondary transition-colors">
              User & Officer Roster
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Staff, field workers, ward engineers & citizen accounts
            </p>
          </div>
        </Link>

        <Link
          to="/admin/departments"
          className="p-6 bg-white rounded-3xl border border-slate-200/90 hover:border-secondary hover:shadow-xl transition-all flex items-center gap-5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
            <span className="material-symbols-outlined text-2xl">domain</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm sm:text-base text-slate-800 group-hover:text-secondary transition-colors">
              Municipal Departments
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Manage solid waste, roads, water supply, lighting divisions
            </p>
          </div>
        </Link>

        <Link
          to="/admin/categories"
          className="p-6 bg-white rounded-3xl border border-slate-200/90 hover:border-secondary hover:shadow-xl transition-all flex items-center gap-5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs">
            <span className="material-symbols-outlined text-2xl">category</span>
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-sm sm:text-base text-slate-800 group-hover:text-secondary transition-colors">
              Grievance Categories
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Map complaint types to municipal departments & SLA timers
            </p>
          </div>
        </Link>
      </div>
    </div>
  )
}
