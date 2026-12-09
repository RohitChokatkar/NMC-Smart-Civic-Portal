import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as categoriesApi from '../api/categories'
import * as departmentsApi from '../api/departments'

export default function AdminCategories() {
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '', defaultDepartment: '' })
  const [formError, setFormError] = useState('')

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getCategories(),
    select: (res) => res.data?.categories || [],
  })

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getDepartments(),
    select: (res) => res.data?.departments || [],
  })

  const createMutation = useMutation({
    mutationFn: (data) => categoriesApi.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setIsModalOpen(false)
      setFormData({ name: '', description: '', defaultDepartment: '' })
      setFormError('')
    },
    onError: (err) => {
      setFormError(err.response?.data?.message || err.message || 'Failed to create category')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    if (!formData.name.trim() || !formData.defaultDepartment) {
      setFormError('Name and default department are required.')
      return
    }
    createMutation.mutate(formData)
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-2">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-on-surface">Complaint Categories</h1>
          <p className="text-base text-on-surface-variant mt-2 max-w-2xl">
            Configure grievance classifications and automatic routing to default municipal departments.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="h-12 px-6 bg-secondary text-on-secondary rounded-2xl text-sm font-bold flex items-center gap-2.5 hover:bg-secondary/90 transition-all shadow-md shrink-0 w-fit cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          Add Category
        </button>
      </div>

      {/* Grid of Categories */}
      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <span className="material-symbols-outlined text-4xl text-secondary animate-spin">progress_activity</span>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-3xl p-12 sm:p-16 text-center border border-outline-variant/60 shadow-sm">
          <span className="material-symbols-outlined text-5xl text-outline-variant mb-4 block">category</span>
          <h3 className="text-lg font-bold text-on-surface">No categories configured</h3>
          <p className="text-sm text-on-surface-variant mt-2">Add complaint types to allow citizens to lodge issues.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-surface-container-lowest rounded-3xl p-7 sm:p-8 border border-outline-variant/60 shadow-sm hover:shadow-md hover:border-secondary/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    <span className="material-symbols-outlined text-base">domain</span>
                    {cat.defaultDepartment?.name || 'General Municipal'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    Active
                  </span>
                </div>
                <h3 className="text-lg font-bold text-on-surface mb-2">{cat.name}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-3">
                  {cat.description || 'Civic issue handled automatically by this department.'}
                </p>
              </div>

              <div className="pt-5 mt-6 border-t border-outline-variant/60 flex items-center justify-between text-xs text-on-surface-variant font-medium">
                <span>Route: Auto-dispatch</span>
                <span className="font-semibold text-secondary">SLA: Normal</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Adding Category */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-surface-container-lowest rounded-3xl p-8 sm:p-10 border border-outline-variant/60 shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-outline-variant/60">
              <h2 className="text-xl font-bold text-on-surface flex items-center gap-2.5">
                <span className="material-symbols-outlined text-secondary text-2xl">add_circle</span>
                Add Complaint Category
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface p-2 rounded-xl hover:bg-surface-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-6 p-4 rounded-2xl bg-red-50 text-red-700 text-sm font-medium border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-2">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Manhole Cover Missing"
                  className="w-full h-13 px-4.5 text-sm bg-surface-container-low border border-outline-variant/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-on-surface mb-2">Default Department *</label>
                <select
                  required
                  value={formData.defaultDepartment}
                  onChange={(e) => setFormData({ ...formData, defaultDepartment: e.target.value })}
                  className="w-full h-13 px-4.5 text-sm bg-surface-container-low border border-outline-variant/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => (
                    <option key={d._id} value={d._id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-on-surface mb-2">Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Criteria for reporting issues under this category..."
                  className="w-full p-4 text-sm bg-surface-container-low border border-outline-variant/80 rounded-2xl focus:outline-none focus:ring-2 focus:ring-secondary text-on-surface resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-4 mt-4 pt-5 border-t border-outline-variant/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-on-surface-variant hover:text-on-surface rounded-xl hover:bg-surface-container transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="h-12 px-6 text-sm font-bold bg-secondary text-on-secondary rounded-2xl hover:bg-secondary/90 transition-all shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {createMutation.isPending ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
