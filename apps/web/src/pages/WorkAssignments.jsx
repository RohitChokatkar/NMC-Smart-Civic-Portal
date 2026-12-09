import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as complaintsApi from '../api/complaints'
import { getStatusConfig, formatComplaintId } from '../lib/status'
import { timeAgo } from '../lib/format'
import { compressImage, SAMPLE_CIVIC_PHOTOS } from '../lib/image'

export default function WorkAssignments() {
  const queryClient = useQueryClient()
  const proofInputRef = useRef(null)

  const [resolveModal, setResolveModal] = useState(null)
  const [resolveNote, setResolveNote] = useState('')
  const [resolutionImageUrl, setResolutionImageUrl] = useState('')
  const [isProcessingProof, setIsProcessingProof] = useState(false)
  const [resolveError, setResolveError] = useState('')

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['worker-complaints'],
    queryFn: () => complaintsApi.getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status, note, resolutionImageUrl }) =>
      complaintsApi.updateStatus(id, { status, note, resolutionImageUrl }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worker-complaints'] })
      queryClient.invalidateQueries({ queryKey: ['complaints'] })
      setResolveModal(null)
      setResolveNote('')
      setResolutionImageUrl('')
      setResolveError('')
    },
    onError: (err) => {
      setResolveError(err.response?.data?.message || err.message || 'Failed to resolve work order')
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

  const activeWork = complaints.filter((c) => ['Assigned', 'In Progress'].includes(c.status))
  const completedWork = complaints.filter((c) => ['Resolved', 'Closed'].includes(c.status))

  return (
    <div className="w-full max-w-5xl mx-auto px-6 sm:px-10 lg:px-12 py-8 sm:py-10 pb-36 md:pb-16 space-y-10">
      {/* Header with Generous Spacing */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
            FIELD CREW CONSOLE
          </span>
          <span className="text-xs font-semibold text-slate-500">Nagpur Municipal Works Operations</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          My Assigned Work Orders
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl leading-relaxed">
          Action on-site civic assignments, update progress states, and upload completion proof photos for citizen verification.
        </p>
      </div>

      {/* Progress Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-3xl">construction</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Open Work Orders</span>
            <div className="text-3xl font-extrabold text-blue-700">{activeWork.length}</div>
            <p className="text-xs text-slate-400">Assigned & In Progress</p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-xs">
            <span className="material-symbols-outlined text-3xl">task_alt</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Resolved Orders</span>
            <div className="text-3xl font-extrabold text-emerald-700">{completedWork.length}</div>
            <p className="text-xs text-slate-400">Successfully verified</p>
          </div>
        </div>
      </div>

      {/* Work Orders List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <span className="material-symbols-outlined text-secondary text-2xl">handyman</span>
            Active Assignments ({activeWork.length})
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Priority sorted
          </span>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <span className="material-symbols-outlined text-4xl text-secondary animate-spin">progress_activity</span>
          </div>
        ) : activeWork.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-sm space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-3xl">done_all</span>
            </div>
            <p className="font-bold text-slate-800 text-lg">No Active Field Orders</p>
            <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
              All assigned complaints have been marked resolved. New dispatch notifications will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {activeWork.map((c) => {
              const cfg = getStatusConfig(c.status)
              return (
                <div
                  key={c._id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm hover:border-secondary hover:shadow-lg transition-all space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-secondary bg-sky-50 px-3 py-1 rounded-lg">
                          {formatComplaintId(c._id)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cfg.badgeClass}`}>
                          {cfg.label}
                        </span>
                        {c.priority && (
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            c.priority === 'Urgent' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {c.priority} Priority
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                        {c.title}
                      </h3>
                      
                      <p className="text-sm text-slate-600 leading-relaxed font-normal">
                        {c.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-500 pt-2 font-medium">
                        <span className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <span className="material-symbols-outlined text-base text-secondary">location_on</span>
                          {c.address || c.landmark || 'Nagpur'}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-base text-slate-400">domain</span>
                          {c.assignedDepartment?.name || 'Municipal Works'}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-base text-slate-400">schedule</span>
                          Reported {timeAgo(c.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Complaint Photo Preview with Photographic Framing */}
                    {c.imageUrl && (
                      <div className="w-full sm:w-48 aspect-[4/3] rounded-2xl overflow-hidden border-2 border-white shadow-md ring-1 ring-slate-200/90 shrink-0 relative bg-slate-100 group">
                        <img
                          src={c.imageUrl}
                          alt="Citizen evidence photo"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold tracking-wider uppercase shadow-xs flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">photo_camera</span>
                          <span>Issue Photo</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Bar with Generous Spacing */}
                  <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-slate-400 font-medium">
                      GPS: {c.location?.coordinates?.[0]?.toFixed(4)}, {c.location?.coordinates?.[1]?.toFixed(4)}
                    </span>

                    <div className="flex items-center gap-3">
                      {c.status === 'Assigned' && (
                        <button
                          onClick={() =>
                            statusMutation.mutate({
                              id: c._id,
                              status: 'In Progress',
                              note: 'Field crew arrived on-site and initiated work',
                            })
                          }
                          disabled={statusMutation.isPending}
                          className="h-11 px-5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-sm flex items-center gap-2 cursor-pointer hover:scale-102"
                        >
                          <span className="material-symbols-outlined text-lg">play_arrow</span>
                          <span>Start On-Site Work</span>
                        </button>
                      )}

                      {c.status === 'In Progress' && (
                        <button
                          onClick={() => {
                            setResolveModal(c)
                            setResolveNote('')
                            setResolutionImageUrl('')
                            setResolveError('')
                          }}
                          className="h-11 px-6 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-md shadow-emerald-600/25 flex items-center gap-2 cursor-pointer hover:scale-102"
                        >
                          <span className="material-symbols-outlined text-lg">check_circle</span>
                          <span>Mark Resolved with Photo</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Completion Modal — Spacious & Beautifully Framed */}
      {resolveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/90 shadow-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto space-y-6">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold text-slate-900">Confirm Resolution & Proof</h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-secondary bg-sky-50 px-2 py-0.5 rounded">
                    {formatComplaintId(resolveModal._id)}
                  </span>
                  <span className="text-xs text-slate-400">• On-site Completion</span>
                </div>
              </div>
              <button
                onClick={() => setResolveModal(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* Complaint Title Banner */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Subject</span>
              <p className="text-sm font-bold text-slate-800">{resolveModal.title}</p>
            </div>

            {resolveError && (
              <div className="p-4 rounded-2xl bg-rose-50 text-rose-800 border border-rose-200 text-xs font-semibold flex items-center gap-2.5">
                <span className="material-symbols-outlined text-lg shrink-0">error</span>
                <span>{resolveError}</span>
              </div>
            )}

            {/* Form Fields with Generous Gaps */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  Resolution Notes / Work Performed <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="4"
                  value={resolveNote}
                  onChange={(e) => setResolveNote(e.target.value)}
                  placeholder="Describe the actions taken on site (e.g., filled pothole with 4 inches asphalt, leveled with roller, reopened lane for traffic)..."
                  className="w-full p-4 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-secondary focus:bg-white text-slate-800 resize-none leading-relaxed transition-all"
                />
              </div>

              {/* Resolution Proof Photo with Proper Framing */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-600 text-lg">verified</span>
                    <span>Resolution Proof Photo (Completion Evidence)</span>
                  </label>
                  {resolutionImageUrl && (
                    <button
                      type="button"
                      onClick={() => setResolutionImageUrl('')}
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      Remove Photo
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
                  /* Properly Framed Image Window */
                  <div className="relative rounded-2xl overflow-hidden border-2 border-emerald-400 bg-slate-900 shadow-md">
                    <div className="aspect-[16/9] w-full">
                      <img
                        src={resolutionImageUrl}
                        alt="Work resolution proof"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 bg-emerald-50 text-emerald-900 text-xs font-semibold flex items-center justify-between border-t border-emerald-200">
                      <span className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-base text-emerald-600">check_circle</span>
                        Verified proof photo attached
                      </span>
                      <button
                        type="button"
                        onClick={() => proofInputRef.current?.click()}
                        className="text-xs font-bold text-emerald-800 underline hover:text-emerald-950"
                      >
                        Change Photo
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => proofInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-slate-300 hover:border-emerald-600 rounded-2xl p-6 text-center bg-slate-50 hover:bg-slate-100 transition-all flex flex-col items-center justify-center gap-2 text-slate-700 cursor-pointer"
                    >
                      {isProcessingProof ? (
                        <>
                          <span className="material-symbols-outlined text-2xl animate-spin text-emerald-600">
                            progress_activity
                          </span>
                          <span className="text-xs font-bold">Compressing photo proof...</span>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <span className="material-symbols-outlined text-2xl">add_a_photo</span>
                          </div>
                          <span className="text-sm font-bold">Upload or Take Completion Photo</span>
                          <span className="text-xs text-slate-400">Auto-compressed for fast 4G upload</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                        Sample Proofs:
                      </span>
                      <button
                        type="button"
                        onClick={() => setResolutionImageUrl(SAMPLE_CIVIC_PHOTOS.resolution_fixed)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                      >
                        ✅ Repaired Road
                      </button>
                      <button
                        type="button"
                        onClick={() => setResolutionImageUrl(SAMPLE_CIVIC_PHOTOS.resolution_clean)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                      >
                        🧹 Cleaned Sanitation
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Buttons with Breathing Room */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResolveModal(null)}
                  className="h-11 px-6 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({
                      id: resolveModal._id,
                      status: 'Resolved',
                      note: resolveNote.trim() || 'Work completed and verified on site by field technician',
                      resolutionImageUrl: resolutionImageUrl || undefined,
                    })
                  }
                  className="h-11 px-7 text-xs font-bold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-md shadow-emerald-600/30 disabled:opacity-50 flex items-center gap-2 cursor-pointer hover:scale-102"
                >
                  {statusMutation.isPending ? (
                    <>
                      <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
                      <span>Submitting Evidence...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-base">check_circle</span>
                      <span>Confirm & Mark Resolved</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
