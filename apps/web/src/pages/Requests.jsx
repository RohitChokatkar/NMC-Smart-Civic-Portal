/**
 * Citizen Requests page — Active / Completed tabs + search + photographic framing
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import * as complaintsApi from '../api/complaints'
import { getStatusConfig, formatComplaintId, ACTIVE_STATUSES, COMPLETED_STATUSES } from '../lib/status'
import { timeAgo, formatDate } from '../lib/format'

export default function Requests() {
  const [tab, setTab] = useState('active')
  const [search, setSearch] = useState('')

  const { data: complaints, isLoading } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => complaintsApi.getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const statuses = tab === 'active' ? ACTIVE_STATUSES : COMPLETED_STATUSES
  const filtered = (complaints || [])
    .filter((c) => statuses.includes(c.status))
    .filter((c) => {
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        formatComplaintId(c._id).toLowerCase().includes(q) ||
        c.category?.name?.toLowerCase().includes(q) ||
        c.address?.toLowerCase().includes(q)
      )
    })

  const activeCount = (complaints || []).filter((c) => ACTIVE_STATUSES.includes(c.status)).length
  const completedCount = (complaints || []).filter((c) => COMPLETED_STATUSES.includes(c.status)).length

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      
      {/* Page Header with Generous Typography Gaps */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-slate-200/80">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse" />
            <span className="text-xs font-bold text-secondary uppercase tracking-widest">
              Nagpur Municipal Public Registry
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight">
            My Civic Grievance Requests
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed sm:leading-loose max-w-2xl">
            Track real-time status transitions, field worker assignments, official updates, and verified photo evidence for all issues lodged from your account.
          </p>
        </div>

        <Link
          to="/report"
          className="h-13 px-7 bg-secondary hover:bg-blue-600 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg shadow-blue-600/30 hover:scale-102 transition-all flex items-center gap-2.5 shrink-0 w-fit"
        >
          <span className="material-symbols-outlined text-xl">add_circle</span>
          <span>Report New Grievance</span>
        </Link>
      </div>

      {/* Tabs and Search Controls with Generous Breathing Room */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Tab Switcher */}
        <div className="flex p-1.5 bg-slate-100 rounded-2xl gap-2 w-full sm:w-auto">
          <button
            onClick={() => setTab('active')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              tab === 'active'
                ? 'bg-white shadow-md text-secondary'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Active Grievances</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              tab === 'active' ? 'bg-secondary text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {activeCount}
            </span>
          </button>

          <button
            onClick={() => setTab('completed')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              tab === 'completed'
                ? 'bg-white shadow-md text-emerald-700'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Resolved & Closed</span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              tab === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {completedCount}
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 sm:max-w-md">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, complaint ID, or address..."
            className="w-full h-13 pl-12 pr-4 bg-white text-slate-800 text-sm rounded-2xl border border-slate-200/90 shadow-sm focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none transition-all placeholder:text-slate-400"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          )}
        </div>
      </div>

      {/* Grievance Records List with Framed Photos & Spacious Typography */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <span className="material-symbols-outlined text-4xl text-secondary animate-spin">
            progress_activity
          </span>
          <p className="text-sm text-slate-500 font-medium">Loading civic records from municipal servers...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 px-6 bg-white rounded-3xl border border-slate-200/90 shadow-sm max-w-xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 mx-auto flex items-center justify-center text-slate-400 shadow-xs">
            <span className="material-symbols-outlined text-3xl">inbox</span>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-800">
              No {tab === 'active' ? 'Active' : 'Resolved'} Grievances Found
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
              {search
                ? 'No complaint records match your current search criteria. Try a different search term.'
                : tab === 'active'
                ? 'You do not have any open complaints in progress. All reported issues have been resolved!'
                : 'Resolved complaints with verified photographic proofs will appear in this archive.'}
            </p>
          </div>
          {tab === 'active' && !search && (
            <Link
              to="/report"
              className="inline-flex items-center gap-2 h-12 px-6 bg-secondary text-white text-xs font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-md"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              File a Grievance Now
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {filtered.map((c) => {
            const cfg = getStatusConfig(c.status)
            return (
              <Link
                key={c._id}
                to={`/requests/${c._id}`}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-secondary transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6 group"
              >
                {/* Left Section: Framed Photo Preview & Detailed Written Information */}
                <div className="flex flex-col sm:flex-row items-start gap-5 sm:gap-6 flex-1 min-w-0">
                  
                  {/* Exhibition Photographic Frame */}
                  {c.imageUrl ? (
                    <div className="w-full sm:w-44 aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border-2 border-white shadow-md ring-1 ring-slate-200/90 shrink-0 relative bg-slate-100 group-hover:ring-secondary/50 transition-all">
                      <img
                        src={c.imageUrl}
                        alt="Citizen uploaded evidence"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold tracking-wider uppercase shadow-xs flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">photo_camera</span>
                        <span>Evidence</span>
                      </div>
                      {c.resolutionImageUrl && (
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-emerald-900/90 text-emerald-200 text-[10px] font-bold border border-emerald-700 shadow-xs flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">verified</span>
                          <span>Proof</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Framed Category Fallback Window */
                    <div className="w-full sm:w-44 aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-br from-slate-50 to-sky-50/50 flex flex-col items-center justify-center gap-2 text-slate-400 shrink-0 shadow-inner">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-secondary shadow-xs">
                        <span className="material-symbols-outlined text-2xl">domain</span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        {c.category?.name || 'Civic Grievance'}
                      </span>
                    </div>
                  )}

                  {/* Written Information with Relaxed Gaps & Typography Leading */}
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-secondary bg-sky-50 px-3 py-1 rounded-lg">
                        {formatComplaintId(c._id)}
                      </span>
                      {c.category?.name && (
                        <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                          {c.category.name}
                        </span>
                      )}
                      {c.priority && (
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                          c.priority === 'Urgent'
                            ? 'bg-rose-100 text-rose-800'
                            : c.priority === 'High'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {c.priority} Priority
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-secondary transition-colors leading-snug line-clamp-1">
                      {c.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal line-clamp-2">
                      {c.description}
                    </p>

                    {/* Metadata Badges with Clear Horizontal Gaps */}
                    <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-500 pt-1 font-medium">
                      <span className="flex items-center gap-1.5 text-slate-700 font-semibold truncate max-w-xs">
                        <span className="material-symbols-outlined text-base text-secondary shrink-0">location_on</span>
                        {c.address || c.landmark || 'Nagpur Central'}
                      </span>
                      {c.assignedDepartment?.name && (
                        <span className="flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base text-slate-400">domain</span>
                          {c.assignedDepartment.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <span className="material-symbols-outlined text-base">schedule</span>
                        {timeAgo(c.updatedAt || c.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Section: Status Indicator & View Action Button */}
                <div className="flex md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4 shrink-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <span className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs ${cfg.badgeClass}`}>
                    <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                    {cfg.label}
                  </span>

                  <span className="text-xs font-bold text-secondary group-hover:translate-x-1 transition-transform flex items-center gap-1.5">
                    <span>View Inspection File</span>
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
