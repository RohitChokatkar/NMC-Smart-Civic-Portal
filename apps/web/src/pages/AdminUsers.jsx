import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as usersApi from '../api/users'
import * as departmentsApi from '../api/departments'
import { formatDate } from '../lib/format'

const ROLE_BADGES = {
  admin: 'bg-purple-100 text-purple-800 border-purple-200',
  staff: 'bg-blue-100 text-blue-800 border-blue-200',
  field_worker: 'bg-amber-100 text-amber-800 border-amber-200',
  citizen: 'bg-emerald-100 text-emerald-800 border-emerald-200',
}

const ROLE_LABELS = {
  admin: 'Administrator',
  staff: 'Department Staff',
  field_worker: 'Field Worker',
  citizen: 'Citizen',
}

export default function AdminUsers() {
  const queryClient = useQueryClient()
  const [roleFilter, setRoleFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'staff',
    department: '',
  })
  const [formError, setFormError] = useState('')

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter, search],
    queryFn: () => usersApi.getUsers({ role: roleFilter === 'all' ? undefined : roleFilter, search: search || undefined }),
    select: (res) => res.data?.users || [],
  })

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentsApi.getDepartments(),
    select: (res) => res.data?.departments || [],
  })

  const createMutation = useMutation({
    mutationFn: (data) => usersApi.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      setIsModalOpen(false)
      setFormData({ name: '', email: '', phone: '', password: '', role: 'staff', department: '' })
      setFormError('')
    },
    onError: (err) => {
      const msg = err.message || err.response?.data?.message || 'Failed to create user'
      setFormError(msg)
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.password) {
      setFormError('Please fill in all required fields.')
      return
    }
    if (formData.password.length < 8) {
      setFormError('Password must be at least 8 characters long.')
      return
    }
    if (formData.role !== 'admin' && !formData.department) {
      setFormError('Please select an assigned municipal department.')
      return
    }

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      password: formData.password,
      role: formData.role,
    }
    if (formData.role !== 'admin' && formData.department) {
      payload.department = formData.department
    }

    createMutation.mutate(payload)
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-4 border-b border-slate-200/80">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-900 border border-purple-200">
              WORKFORCE MANAGEMENT
            </span>
            <span className="text-xs font-semibold text-slate-500">• Nagpur Municipal Personnel</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Municipal Workforce & Users
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Manage administrative personnel, department officers, field crews, and registered residents
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="h-12 px-6 bg-secondary text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-blue-600 transition-all shadow-md shadow-blue-500/20 shrink-0 w-fit cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">person_add</span>
          Add Official / User
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5">
        {/* Role Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'admin', 'staff', 'field_worker', 'citizen'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold capitalize transition-all cursor-pointer ${
                roleFilter === r
                  ? 'bg-secondary text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {r === 'all' ? 'All Roles' : ROLE_LABELS[r] || r}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[280px]">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xl">
            search
          </span>
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-4 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 placeholder:text-slate-400 transition-all"
          />
        </div>
      </div>

      {/* Users Content */}
      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <span className="material-symbols-outlined text-3xl text-secondary animate-spin">progress_activity</span>
        </div>
      ) : users.length === 0 ? (
        <div className="bg-white rounded-3xl p-14 text-center border border-slate-200/90 shadow-sm space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 mx-auto flex items-center justify-center text-slate-400">
            <span className="material-symbols-outlined text-3xl">person_search</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800">No users found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Try adjusting your filters or search keywords.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          {/* Desktop Table View */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6 font-bold">User</th>
                  <th className="py-4 px-6 font-bold">Role</th>
                  <th className="py-4 px-6 font-bold hidden md:table-cell">Department</th>
                  <th className="py-4 px-6 font-bold hidden sm:table-cell">Contact Phone</th>
                  <th className="py-4 px-6 font-bold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4.5 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-secondary to-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-xs">
                          {u.name?.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800">{u.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4.5 px-6">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${ROLE_BADGES[u.role] || 'bg-gray-100 text-gray-800'}`}>
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="py-4.5 px-6 hidden md:table-cell text-slate-600 text-xs font-medium">
                      {u.department?.name || (u.role === 'admin' ? 'City Administration' : '—')}
                    </td>
                    <td className="py-4.5 px-6 hidden sm:table-cell text-slate-700 text-xs font-mono font-semibold">
                      {u.phone || '—'}
                    </td>
                    <td className="py-4.5 px-6 text-right">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${u.isActive !== false ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {u.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Adding New User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2.5">
                <span className="material-symbols-outlined text-secondary text-2xl">person_add</span>
                Create Municipal Personnel
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 text-rose-700 text-sm font-semibold border border-rose-200 flex items-start gap-2.5">
                <span className="material-symbols-outlined text-rose-600 text-lg shrink-0 mt-0.5">error</span>
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Deshmukh"
                  className="w-full h-13 px-4.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="officer@nmc.gov.in"
                    className="w-full h-13 px-4.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full h-13 px-4.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">User Role *</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full h-13 px-4.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 transition-all"
                  >
                    <option value="staff">Staff Officer</option>
                    <option value="field_worker">Field Worker / Crew</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Password * <span className="text-slate-400 font-normal">(min 8 chars)</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full h-13 px-4.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {formData.role !== 'admin' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Assigned Municipal Department *
                  </label>
                  <select
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full h-13 px-4.5 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-slate-800 transition-all"
                  >
                    <option value="">Select Department for this Officer...</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-end gap-4 mt-2 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="h-12 px-6 text-sm font-bold bg-secondary hover:bg-blue-600 text-white rounded-2xl transition-all shadow-md shadow-blue-500/20 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  {createMutation.isPending ? (
                    <>
                      <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-lg">check</span>
                      <span>Create Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
