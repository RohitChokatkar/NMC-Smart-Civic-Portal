import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import site from '../config/site'

const ROLE_LANDING = { citizen: '/', staff: '/staff', field_worker: '/work', admin: '/admin' }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const passwordInputRef = useRef(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [selectedRoleHint, setSelectedRoleHint] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e?.preventDefault()
    if (!email.trim() || !password) {
      setError('Please provide both email and password to sign in.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const user = await login({ email: email.trim().toLowerCase(), password })
      navigate(ROLE_LANDING[user.role] || '/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectRole = (roleName, roleEmail) => {
    setEmail(roleEmail)
    setPassword('Password@123')
    setError('')
    setSelectedRoleHint({ name: roleName, email: roleEmail })
    setTimeout(() => {
      passwordInputRef.current?.focus()
    }, 50)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50/40 to-slate-100 flex flex-col items-center justify-center p-6 sm:p-10 lg:p-12">
      <div className="w-full max-w-lg space-y-8">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-900 flex items-center justify-center shadow-md">
            <span className="text-white font-extrabold text-lg tracking-wider">{site.shortName}</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary block">{site.cityName}</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{site.name}</h1>
            <p className="text-sm text-slate-500 font-medium">Smart Civic Complaint & Resolution Portal</p>
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-11 border border-slate-200/90 shadow-xl shadow-slate-200/60 space-y-7">
          <div className="space-y-1.5 pb-2 border-b border-slate-100">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Sign In to Your Account</h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Access your municipal dashboard, report issues, and monitor live ground resolution.
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 text-rose-800 border border-rose-200 p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-3">
              <span className="material-symbols-outlined text-xl text-rose-600 shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-13 px-4.5 bg-slate-50 text-slate-800 text-sm sm:text-base rounded-2xl border border-slate-200 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none transition-all placeholder:text-slate-400"
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Password
                </label>
              </div>
              <input
                ref={passwordInputRef}
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-13 px-4.5 bg-slate-50 text-slate-800 text-sm sm:text-base rounded-2xl border border-slate-200 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none transition-all placeholder:text-slate-400"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-13 bg-secondary hover:bg-blue-600 text-white text-sm sm:text-base font-bold rounded-2xl shadow-lg shadow-blue-500/25 hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-2.5 mt-2 cursor-pointer"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin text-xl">progress_activity</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-xl">login</span>
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Demo Accounts Selector Section */}
          <div className="pt-6 border-t border-slate-100 space-y-4">
            <div className="text-center space-y-1">
              <span className="block text-xs font-bold uppercase tracking-widest text-slate-500">
                Instant Demo Account Access
              </span>
              <p className="text-xs text-slate-400">
                Click any role below to prefill credentials and explore the portal:
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleSelectRole('Admin', 'admin@nmc.gov.in')}
                className={`p-3 sm:p-3.5 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                  email === 'admin@nmc.gov.in'
                    ? 'bg-purple-100 text-purple-900 border-purple-400 ring-2 ring-purple-400/30 shadow-sm'
                    : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
                }`}
              >
                <span className="material-symbols-outlined text-xl">admin_panel_settings</span>
                <span>Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectRole('Staff', 'staff@nmc.gov.in')}
                className={`p-3 sm:p-3.5 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                  email === 'staff@nmc.gov.in'
                    ? 'bg-blue-100 text-blue-900 border-blue-400 ring-2 ring-blue-400/30 shadow-sm'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200'
                }`}
              >
                <span className="material-symbols-outlined text-xl">engineering</span>
                <span>Staff</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectRole('Citizen', 'citizen@example.com')}
                className={`p-3 sm:p-3.5 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                  email === 'citizen@example.com'
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400 ring-2 ring-emerald-400/30 shadow-sm'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                }`}
              >
                <span className="material-symbols-outlined text-xl">person</span>
                <span>Citizen</span>
              </button>
            </div>

            {selectedRoleHint && (
              <div className="p-3.5 rounded-2xl bg-sky-50/90 border border-sky-100 text-center space-y-1">
                <p className="text-xs text-slate-700">
                  Selected role: <span className="font-bold text-secondary">{selectedRoleHint.name}</span> (<span className="font-mono text-xs">{selectedRoleHint.email}</span>)
                </p>
                <p className="text-[11px] text-slate-500">
                  Password pre-filled. Click <strong>Sign In</strong> above to enter.
                </p>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-slate-500 pt-1">
            New resident?{' '}
            <Link to="/register" className="text-secondary font-bold hover:underline">
              Create Citizen Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
