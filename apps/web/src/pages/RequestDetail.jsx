import { useState, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import * as complaintsApi from '../api/complaints'
import * as usersApi from '../api/users'
import { getStatusConfig, formatComplaintId } from '../lib/status'
import { formatDate, timeAgo, formatRole } from '../lib/format'
import { compressImage, SAMPLE_CIVIC_PHOTOS } from '../lib/image'

export default function RequestDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const proofInputRef = useRef(null)
  const [note, setNote] = useState('')
  const [newComment, setNewComment] = useState('')
  const [showReopen, setShowReopen] = useState(false)
  const [assignWorkerModal, setAssignWorkerModal] = useState(false)
  const [selectedWorker, setSelectedWorker] = useState('')
  const [assignNote, setAssignNote] = useState('')
  const [assignError, setAssignError] = useState('')
  const [isDispatching, setIsDispatching] = useState(false)
  const [resolveModalOpen, setResolveModalOpen] = useState(false)
  const [resolveNote, setResolveNote] = useState('')
  const [resolveError, setResolveError] = useState('')
  const [resolutionImageUrl, setResolutionImageUrl] = useState('')
  const [isProcessingProof, setIsProcessingProof] = useState(false)
  const [previewImageModal, setPreviewImageModal] = useState(null)

  const handleDispatch = async () => {
    if (!selectedWorker) {
      setAssignError('Please select a field worker.')
      return
    }
    setAssignError('')
    setIsDispatching(true)
    try {
      // Backend requires complaint to be in 'Under Review' or 'Reopened' before assigning
      if (complaint.status === 'Submitted') {
        await complaintsApi.updateStatus(id, {
          status: 'Under Review',
          note: 'Accepted for review prior to field dispatch',
        })
      }
      await complaintsApi.assignComplaint(id, {
        fieldWorkerId: selectedWorker,
        note: assignNote || undefined,
      })
      queryClient.invalidateQueries({ queryKey: ['complaint', id] })
      queryClient.invalidateQueries({ queryKey: ['updates', id] })
      queryClient.invalidateQueries({ queryKey: ['complaints'] })
      setAssignWorkerModal(false)
      setSelectedWorker('')
      setAssignNote('')
    } catch (err) {
      setAssignError(err.response?.data?.message || err.message || 'Failed to dispatch field worker')
    } finally {
      setIsDispatching(false)
    }
  }

  const { data: complaint, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => complaintsApi.getComplaintById(id),
    select: (res) => res.data?.complaint,
  })

  const { data: updates = [] } = useQuery({
    queryKey: ['updates', id],
    queryFn: () => complaintsApi.getUpdates(id),
    select: (res) => res.data?.updates || [],
  })

  const { data: fieldWorkers = [] } = useQuery({
    queryKey: ['field-workers'],
    queryFn: () => usersApi.getFieldWorkers(),
    enabled: user?.role === 'staff' || user?.role === 'admin',
    select: (res) => res.data?.users || [],
  })

  const resolutionMutation = useMutation({
    mutationFn: (data) => complaintsApi.respondResolution(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] })
      queryClient.invalidateQueries({ queryKey: ['updates', id] })
      queryClient.invalidateQueries({ queryKey: ['complaints'] })
      setNote('')
      setShowReopen(false)
    },
  })

  const handleProofFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setIsProcessingProof(true)
      const compressed = await compressImage(file, 1000, 0.75)
      setResolutionImageUrl(compressed)
    } catch (err) {
      alert(err.message || 'Failed to process proof photo')
    } finally {
      setIsProcessingProof(false)
      if (proofInputRef.current) proofInputRef.current.value = ''
    }
  }

  const statusMutation = useMutation({
    mutationFn: (data) => complaintsApi.updateStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] })
      queryClient.invalidateQueries({ queryKey: ['updates', id] })
      queryClient.invalidateQueries({ queryKey: ['complaints'] })
      setResolveModalOpen(false)
      setResolveNote('')
      setResolutionImageUrl('')
      setResolveError('')
    },
    onError: (err) => {
      setResolveError(err.response?.data?.message || err.message || 'Failed to update complaint status')
    },
  })

  const assignMutation = useMutation({
    mutationFn: (data) => complaintsApi.assignComplaint(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] })
      queryClient.invalidateQueries({ queryKey: ['updates', id] })
      setAssignWorkerModal(false)
      setSelectedWorker('')
      setAssignNote('')
    },
  })

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <span className="material-symbols-outlined text-3xl text-secondary animate-spin">progress_activity</span>
      </div>
    )
  }

  if (!complaint) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <span className="material-symbols-outlined text-4xl text-outline-variant block mb-2">error</span>
        <h2 className="text-lg font-bold text-on-surface">Complaint Not Found</h2>
        <p className="text-xs text-on-surface-variant mt-1">This complaint may have been archived or removed.</p>
        <Link to="/requests" className="text-secondary text-xs font-semibold mt-3 inline-block hover:underline">
          ← Back to all requests
        </Link>
      </div>
    )
  }

  const cfg = getStatusConfig(complaint.status)
  const isOwner = user?.id === (complaint.citizen?._id || complaint.citizen)
  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff'
  const isFieldWorker = user?.role === 'field_worker' && complaint.assignedFieldWorker?._id === user?.id
  const canRespond = isOwner && complaint.status === 'Resolved'

  return (
    <div className="w-full max-w-5xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 flex flex-col gap-8 sm:gap-10">
      {/* Back button */}
      <div>
        <Link
          to={user?.role === 'admin' ? '/admin' : user?.role === 'staff' ? '/staff/queue' : '/requests'}
          className="text-xs sm:text-sm font-bold text-slate-500 hover:text-secondary flex items-center gap-1.5 w-fit"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>Back to Grievance Dashboard</span>
        </Link>
      </div>

      {/* Main Header Card with Spacious Typography */}
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-secondary bg-sky-50 px-3 py-1 rounded-lg">
              {formatComplaintId(complaint._id)}
            </span>
            <span className="text-xs font-semibold text-slate-400">• Nagpur Civic Registry</span>
          </div>
          <span className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs ${cfg.badgeClass}`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            {cfg.label}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-snug">
          {complaint.title}
        </h1>
        
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
          Registered on <strong className="text-slate-700">{formatDate(complaint.createdAt)}</strong> • Assigned to Department:{' '}
          <strong className="text-secondary">{complaint.assignedDepartment?.name || 'General Municipal Works'}</strong>
        </p>

        {/* Status progress bar with Generous Gaps */}
        {cfg.progress !== null && (
          <div className="pt-4 mt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Municipal Resolution Pipeline
              </span>
              <span className="font-bold tabular-nums text-secondary text-sm">{cfg.progress}% Completed</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-secondary transition-all duration-500"
                style={{ width: `${cfg.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Staff & Admin Action Console */}
      {isStaffOrAdmin && (
        <div className="bg-gradient-to-r from-blue-50 via-sky-50/50 to-blue-50 rounded-3xl p-6 sm:p-7 border border-blue-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-blue-700">admin_panel_settings</span>
              Official Authority & Crew Dispatch Controls
            </span>
            <span className="text-xs text-blue-700 font-bold bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
              {user.role.toUpperCase()}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-blue-800 leading-relaxed max-w-2xl">
            Authorize review status, assign certified field crews, or verify work execution.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {complaint.status === 'Submitted' && (
              <button
                onClick={() => statusMutation.mutate({ status: 'Under Review', note: 'Staff verified complaint details' })}
                disabled={statusMutation.isPending}
                className="px-5 py-2.5 bg-blue-700 text-white rounded-xl text-xs font-bold hover:bg-blue-800 transition-all shadow-sm hover:scale-102"
              >
                Accept for Division Review
              </button>
            )}

            {['Submitted', 'Under Review', 'Reopened'].includes(complaint.status) && (
              <button
                onClick={() => setAssignWorkerModal(true)}
                className="px-5 py-2.5 bg-secondary text-white rounded-xl text-xs font-bold hover:bg-secondary/90 transition-all shadow-sm flex items-center gap-2 hover:scale-102"
              >
                <span className="material-symbols-outlined text-base">person_add</span>
                Assign Field Worker
              </button>
            )}

            {complaint.status === 'In Progress' && (
              <button
                onClick={() => {
                  setResolveModalOpen(true)
                  setResolveNote('')
                  setResolutionImageUrl('')
                }}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-md shadow-emerald-600/20 flex items-center gap-2 hover:scale-102"
              >
                <span className="material-symbols-outlined text-base">check_circle</span>
                Mark Resolved with Photo
              </button>
            )}

            {complaint.status !== 'Rejected' && complaint.status !== 'Closed' && (
              <button
                onClick={() => {
                  const reason = window.prompt('Enter reason for rejecting this complaint:')
                  if (reason) statusMutation.mutate({ status: 'Rejected', note: reason })
                }}
                disabled={statusMutation.isPending}
                className="px-4 py-2.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-bold transition-colors"
              >
                Reject Complaint
              </button>
            )}
          </div>
        </div>
      )}

      {/* Field Worker Action Card */}
      {isFieldWorker && (
        <div className="bg-amber-50 rounded-3xl p-6 sm:p-7 border border-amber-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-amber-700">engineering</span>
              Field Operations Action Card
            </span>
          </div>

          <p className="text-xs sm:text-sm text-amber-800 leading-relaxed max-w-2xl">
            You are assigned as the primary field technician for this civic work order. Update operations in real time.
          </p>

          <div className="flex items-center gap-3 pt-1">
            {complaint.status === 'Assigned' && (
              <button
                onClick={() => statusMutation.mutate({ status: 'In Progress', note: 'Field technician commenced repair work' })}
                disabled={statusMutation.isPending}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-sm flex items-center gap-2 hover:scale-102"
              >
                <span className="material-symbols-outlined text-base">play_arrow</span>
                Start On-Site Work
              </button>
            )}
            {complaint.status === 'In Progress' && (
              <button
                onClick={() => {
                  setResolveModalOpen(true)
                  setResolveNote('')
                  setResolutionImageUrl('')
                }}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-md shadow-emerald-600/25 flex items-center gap-2 hover:scale-102"
              >
                <span className="material-symbols-outlined text-base">check_circle</span>
                Mark as Resolved with Photo
              </button>
            )}
          </div>
        </div>
      )}

      {/* Details Grid with Generous Gaps */}
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Issue Category</span>
          <span className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-lg text-secondary">category</span>
            {complaint.category?.name || 'Civic Issue'}
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Operational Priority</span>
          <span className={`inline-block text-xs font-bold px-3 py-1 rounded-lg ${
            complaint.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
          }`}>
            {complaint.priority || 'Normal'} Priority
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Responsible Department</span>
          <span className="text-base font-semibold text-slate-800">
            {complaint.assignedDepartment?.name || 'General Municipal Works'}
          </span>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Location & Landmark</span>
          <span className="text-base text-slate-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-lg text-secondary shrink-0">location_on</span>
            {complaint.address || complaint.landmark || 'Nagpur Central'}
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Field Assignee</span>
          <span className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-lg text-secondary">engineering</span>
            {complaint.assignedFieldWorker?.name || 'Pending assignment'}
          </span>
        </div>
      </div>

      {/* Visual Evidence Photos: Citizen Evidence & Field Resolution Proof with Authentic Exhibition Framing */}
      {(complaint.imageUrl || complaint.resolutionImageUrl) && (
        <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-secondary text-2xl">photo_library</span>
                <h2 className="text-xl font-extrabold text-slate-900">Visual Evidence & Photo Documentation</h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Inspect high-resolution photographic evidence filed by the resident and verified on-site by field crews.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-200 w-fit">
              GEO-EVIDENCE ARCHIVE
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {/* Citizen Issue Photo with Exhibition Frame */}
            {complaint.imageUrl && (
              <div className="bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-3xl p-5 sm:p-6 border-2 border-slate-200/90 shadow-md space-y-4 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Original Citizen Report Photo
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-200">
                      Issue Evidence
                    </span>
                  </div>

                  {/* Photographic Framed Viewport */}
                  <div
                    onClick={() => setPreviewImageModal({ url: complaint.imageUrl, title: 'Original Citizen Issue Photo' })}
                    className="aspect-[16/10] sm:aspect-video rounded-2xl overflow-hidden border-2 border-slate-300/80 shadow-inner cursor-pointer group relative bg-slate-900 ring-1 ring-black/5"
                  >
                    <img
                      src={complaint.imageUrl}
                      alt="Citizen issue evidence"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-xs text-white text-[10px] font-mono tracking-wider shadow-sm flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-xs text-amber-400">pin_drop</span>
                      <span>{complaint.address || complaint.landmark || 'Nagpur Zone'}</span>
                    </div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-2">
                      <span className="material-symbols-outlined text-xl">zoom_in</span>
                      <span>Inspect High-Res Photo</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-normal pt-2 border-t border-slate-200/80">
                  Uploaded by resident upon registration for municipal evaluation.
                </p>
              </div>
            )}

            {/* Field Crew Resolution Proof Photo with Exhibition Frame */}
            {complaint.resolutionImageUrl && (
              <div className="bg-gradient-to-b from-emerald-50/70 to-emerald-100/50 rounded-3xl p-5 sm:p-6 border-2 border-emerald-300/90 shadow-md space-y-4 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">
                        Field Resolution Proof Photo
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 text-[10px] font-bold border border-emerald-300">
                      Verified Fix
                    </span>
                  </div>

                  {/* Photographic Framed Viewport */}
                  <div
                    onClick={() => setPreviewImageModal({ url: complaint.resolutionImageUrl, title: 'Field Crew Resolution Proof Photo' })}
                    className="aspect-[16/10] sm:aspect-video rounded-2xl overflow-hidden border-2 border-emerald-300/90 shadow-inner cursor-pointer group relative bg-slate-900 ring-1 ring-black/5"
                  >
                    <img
                      src={complaint.resolutionImageUrl}
                      alt="Work completed proof"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-emerald-950/85 backdrop-blur-xs text-emerald-200 text-[10px] font-mono tracking-wider shadow-sm flex items-center gap-1.5 border border-emerald-700/50">
                      <span className="material-symbols-outlined text-xs text-emerald-400">verified</span>
                      <span>Work Completed & Cleared</span>
                    </div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-2">
                      <span className="material-symbols-outlined text-xl">zoom_in</span>
                      <span>Inspect Resolution Proof</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed font-semibold pt-2 border-t border-emerald-200/80">
                  Site verified and captured on site by technician before marking Resolved.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Description Card with Relaxed Spacing */}
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-sm space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Complaint Detailed Description</h2>
        <p className="text-base sm:text-lg text-slate-800 leading-relaxed sm:leading-loose whitespace-pre-wrap font-normal">
          {complaint.description}
        </p>
      </div>

      {/* Activity Timeline with Generous Gaps */}
      <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <span className="material-symbols-outlined text-secondary text-2xl">history</span>
          <h2 className="text-xl font-extrabold text-slate-900">Official Activity & Resolution Log</h2>
        </div>

        {updates.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No status updates logged yet.</p>
        ) : (
          <div className="flex flex-col space-y-6">
            {updates.map((update, i) => {
              const ucfg = getStatusConfig(update.status)
              return (
                <div key={update._id || i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-4 h-4 rounded-full mt-1.5 shrink-0 bg-secondary shadow-sm" />
                    {i < updates.length - 1 && <div className="w-0.5 flex-1 bg-slate-200 my-1" />}
                  </div>
                  <div className="pb-6 flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{update.status}</span>
                      <span className="text-xs text-slate-400">• {timeAgo(update.createdAt)}</span>
                    </div>
                    {update.author && (
                      <p className="text-xs text-slate-500 font-medium">
                        Logged by: {update.author.name} ({formatRole(update.author.role)})
                      </p>
                    )}
                    {update.note && (
                      <p className="text-sm text-slate-700 bg-slate-50 rounded-2xl p-4 leading-relaxed border border-slate-100">
                        {update.note}
                      </p>
                    )}
                    {update.imageUrl && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setPreviewImageModal({ url: update.imageUrl, title: `Update Photo: ${update.status}` })}
                          className="group relative inline-block rounded-2xl overflow-hidden border-2 border-slate-200 hover:border-secondary transition-all shadow-sm"
                        >
                          <img src={update.imageUrl} alt="Update attachment" className="h-32 w-52 object-cover" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
                            <span className="material-symbols-outlined text-base">zoom_in</span>
                            <span>View Proof</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Citizen Resolution Feedback (Confirm / Reopen) */}
      {canRespond && (
        <div className="bg-white rounded-3xl p-7 sm:p-9 border-2 border-emerald-300 shadow-lg space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900">Citizen Verification & Closure</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Municipal crews have marked this grievance as resolved with on-site proof photos. Please review and confirm closure or reopen if unfinished.
            </p>
          </div>

          <button
            onClick={() => resolutionMutation.mutate({ action: 'confirm', note: 'Citizen confirmed resolution' })}
            disabled={resolutionMutation.isPending}
            className="w-full h-13 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 cursor-pointer hover:scale-[1.01]"
          >
            <span className="material-symbols-outlined text-xl">check_circle</span>
            <span>Confirm Satisfactory Resolution & Close File</span>
          </button>

          {!showReopen ? (
            <button
              onClick={() => setShowReopen(true)}
              className="w-full text-center text-xs font-bold text-amber-700 hover:underline py-2"
            >
              Issue still persists? Reopen Complaint
            </button>
          ) : (
            <div className="flex flex-col gap-3 pt-3 border-t border-slate-200">
              <label className="text-xs font-bold text-slate-800">Reason for reopening *</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Explain what work was missed or remains unresolved..."
                rows={3}
                className="w-full p-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-secondary text-slate-800 resize-none leading-relaxed"
              />
              <button
                onClick={() => {
                  if (!note.trim()) return
                  resolutionMutation.mutate({ action: 'reopen', note: note.trim() })
                }}
                disabled={!note.trim() || resolutionMutation.isPending}
                className="w-full h-12 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-2xl transition-all disabled:opacity-50 shadow-sm"
              >
                Submit Reopen Request to NMC
              </button>
            </div>
          )}
        </div>
      )}

      {/* Assignment Modal for Staff/Admin */}
      {assignWorkerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-outline-variant">
              <div>
                <h3 className="text-base font-bold text-on-surface">Assign Field Worker</h3>
                <span className="text-xs text-on-surface-variant font-mono">{formatComplaintId(complaint._id)}</span>
              </div>
              <button onClick={() => setAssignWorkerModal(false)} className="text-on-surface-variant p-1">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {assignError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs font-semibold border border-red-200">
                {assignError}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Select Field Worker *</label>
                <select
                  value={selectedWorker}
                  onChange={(e) => setSelectedWorker(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                >
                  <option value="">Select worker...</option>
                  {fieldWorkers.map((w) => (
                    <option key={w._id} value={w._id}>
                      {w.name} ({w.phone || w.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Work Instructions</label>
                <textarea
                  rows="2"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="Specific instructions or tools needed..."
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setAssignWorkerModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!selectedWorker || isDispatching}
                  onClick={handleDispatch}
                  className="px-5 py-2 text-xs font-semibold bg-secondary text-on-secondary rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                >
                  {isDispatching ? (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                      Dispatching...
                    </>
                  ) : (
                    'Dispatch'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Staff / Worker Confirm Resolution Modal with Proof Photo */}
      {resolveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-outline-variant">
              <div>
                <h3 className="text-base font-bold text-on-surface">Confirm Resolution & Proof</h3>
                <span className="text-xs text-on-surface-variant font-mono">{formatComplaintId(complaint._id)}</span>
              </div>
              <button onClick={() => setResolveModalOpen(false)} className="text-on-surface-variant p-1">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {resolveError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-base shrink-0">error</span>
                <span>{resolveError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Resolution Notes / Summary of Work Performed *
                </label>
                <textarea
                  rows="3"
                  value={resolveNote}
                  onChange={(e) => setResolveNote(e.target.value)}
                  placeholder="Describe the actions taken to fix the issue on site..."
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface resize-none"
                />
              </div>

              {/* Photo Proof Upload */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-on-surface flex items-center gap-1">
                    <span className="material-symbols-outlined text-emerald-600 text-sm">verified</span>
                    Resolution Proof Photo (Completion Evidence)
                  </label>
                  {resolutionImageUrl && (
                    <button
                      type="button"
                      onClick={() => setResolutionImageUrl('')}
                      className="text-xs text-error hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="file"
                  ref={proofInputRef}
                  accept="image/*"
                  capture="environment"
                  onChange={handleProofFileChange}
                  className="hidden"
                />

                {resolutionImageUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-emerald-300 bg-surface-container-low">
                    <img
                      src={resolutionImageUrl}
                      alt="Resolution proof"
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-2 bg-emerald-50 text-emerald-800 text-[11px] font-semibold flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-emerald-600">check_circle</span>
                        Resolution photo attached
                      </span>
                      <button
                        type="button"
                        onClick={() => proofInputRef.current?.click()}
                        className="underline"
                      >
                        Change
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => proofInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-outline-variant hover:border-emerald-600 rounded-xl p-3 text-center bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-center gap-2 text-xs font-medium text-on-surface"
                    >
                      {isProcessingProof ? (
                        <>
                          <span className="material-symbols-outlined text-sm animate-spin text-emerald-600">
                            progress_activity
                          </span>
                          Compressing photo proof...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-base text-emerald-600">
                            add_a_photo
                          </span>
                          Snap / Upload Proof Photo
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-semibold text-on-surface-variant uppercase">
                        Sample Proof:
                      </span>
                      <button
                        type="button"
                        onClick={() => setResolutionImageUrl(SAMPLE_CIVIC_PHOTOS.resolution_fixed)}
                        className="px-2 py-0.5 bg-surface-container hover:bg-surface-container-high text-on-surface rounded text-[11px] border border-outline-variant"
                      >
                        ✅ Repaired
                      </button>
                      <button
                        type="button"
                        onClick={() => setResolutionImageUrl(SAMPLE_CIVIC_PHOTOS.resolution_clean)}
                        className="px-2 py-0.5 bg-surface-container hover:bg-surface-container-high text-on-surface rounded text-[11px] border border-outline-variant"
                      >
                        🧹 Cleaned
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setResolveModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      status: 'Resolved',
                      note: resolveNote.trim() || 'Work completed and verified on site',
                      resolutionImageUrl: resolutionImageUrl || undefined,
                    })
                  }
                  className="px-5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  {statusMutation.isPending ? (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      Confirm & Mark Resolved
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-view Lightbox Modal */}
      {previewImageModal && (
        <div
          onClick={() => setPreviewImageModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in cursor-zoom-out"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-container-lowest rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-outline-variant"
          >
            <div className="p-3.5 border-b border-outline-variant flex items-center justify-between">
              <span className="text-sm font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">image</span>
                {previewImageModal.title || 'Photo Evidence'}
              </span>
              <button
                onClick={() => setPreviewImageModal(null)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <div className="p-2 bg-black flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={previewImageModal.url}
                alt={previewImageModal.title || 'Preview'}
                className="max-h-[75vh] max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
