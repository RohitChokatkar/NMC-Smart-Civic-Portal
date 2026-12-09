import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as departmentsApi from '../api/departments'
import * as complaintsApi from '../api/complaints'
import { ACTIVE_STATUSES } from '../lib/status'

export default function AdminDepartments() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '', contactEmail: '' })
  const [formError, setFormError] = useState('')

  const { data: departments = [], isLoading: loadingDepts } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getDepartments(),
    select: (res) => res.data?.departments || [],
  })

  const { data: complaints = [] } = useQuery({
    queryKey: ['admin-complaints'],
    queryFn: () => complaintsApi.getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const createMutation = useMutation({
    mutationFn: (data) => departmentsApi.createDepartment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
      setIsModalOpen(false)
      setFormData({ name: '', description: '', contactEmail: '' })
      setFormError('')
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || err.message || 'Failed to create department')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    if (!formData.name.trim()) {
      setFormError('Department name is required.')
      return
    }
    createMutation.mutate(formData)
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-4 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
              DIVISIONAL DIRECTORY
            </span>
            <span className="text-xs font-semibold text-slate-500">• Municipal Governance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Municipal Departments
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Organize civic operational divisions, grievance routing, and official department contacts
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="h-12 px-6 bg-secondary text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-md shadow-blue-500/20 shrink-0 w-fit cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          Add Department
        </button>
      </div>

      {/* Grid of Departments */}
      {loadingDepts ? (
        <div className="flex justify-center items-center py-24">
          <span className="material-symbols-outlined text-3xl text-secondary animate-spin">progress_activity</span>
        </div>
      ) : departments.length === 0 ? (
        <div className="bg-white rounded-3xl p-14 text-center border border-slate-200/90 shadow-sm space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
            <span className="material-symbols-outlined text-3xl">domain_disabled</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800">No departments configured</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Create your first municipal division to route complaints.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {departments.map((dept) => {
            const deptComplaints = complaints.filter(
              (c) => c.assignedDepartment?._id === dept._id || c.assignedDepartment === dept._id
            )
            const activeCount = deptComplaints.filter((c) => ACTIVE_STATUSES.includes(c.status)).length

            return (
              <div
                key={dept._id}
                className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-secondary transition-all flex flex-col justify-between space-y-5 group"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-sky-50 text-secondary flex items-center justify-center shadow-xs">
                      <span className="material-symbols-outlined text-2xl">domain</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      Active
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-secondary transition-colors mb-1">
                      {dept.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-3">
                      {dept.description || 'Handles complaints, maintenance, and resident requests for this division.'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Official Channel</span>
                    <span className="text-slate-700 font-semibold truncate max-w-[170px] mt-0.5">
                      {dept.contactEmail || 'desk@nmc.gov.in'}
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Workload</span>
                    <span className="font-bold text-secondary mt-0.5">
                      {activeCount} active / {deptComplaints.length} total
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal for Adding Department */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-outline-variant">
              <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary">domain_add</span>
                Add Municipal Department
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface p-1 rounded-lg"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs font-medium border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Department Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Garden & Public Parks"
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Contact Email</label>
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  placeholder="parks@nmc.gov.in"
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Description / Scope</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Key responsibilities and types of issues handled by this department..."
                  className="w-full px-3 py-2 text-sm bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 mt-4 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 text-xs font-semibold bg-secondary text-on-secondary rounded-lg hover:bg-secondary/90 transition-colors shadow-sm disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Saving...' : 'Save Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
