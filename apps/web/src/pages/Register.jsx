/**
 * Register page
 */
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setFieldErrors({})
    setLoading(true)
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (err) {
      if (err.errors) {
        const mapped = {}
        err.errors.forEach((e) => { mapped[e.path?.[0] || 'general'] = e.message })
        setFieldErrors(mapped)
      }
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50/40 to-slate-100 flex flex-col items-center justify-center p-6 sm:p-10 lg:p-12">
      <div className="w-full max-w-lg space-y-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-900 flex items-center justify-center shadow-md">
            <span className="text-white font-extrabold text-lg tracking-wider">NMC</span>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary block">Nagpur Municipal Corporation</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Create Resident Account</h1>
            <p className="text-sm text-slate-500 font-medium">Register to lodge complaints and track civic repairs with photo evidence</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-11 border border-slate-200/90 shadow-xl shadow-slate-200/60 space-y-7">
          {error && (
            <div className="bg-rose-50 text-rose-800 border border-rose-200 p-4 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-3">
              <span className="material-symbols-outlined text-xl text-rose-600 shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
            <Field id="name" label="Full Name" type="text" value={form.name} onChange={set('name')} placeholder="e.g., Rajesh Sharma" error={fieldErrors.name} required minLength={2} maxLength={100} />
            <Field id="email" label="Email Address" type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" error={fieldErrors.email} required autoComplete="email" />
            <Field id="phone" label="Phone Number" type="tel" value={form.phone} onChange={set('phone')} placeholder="9876543210" error={fieldErrors.phone} required minLength={7} maxLength={20} />
            <Field id="password" label="Password" type="password" value={form.password} onChange={set('password')} placeholder="Min 8 characters" error={fieldErrors.password} required minLength={8} maxLength={72} autoComplete="new-password" />

            <button
              type="submit"
              disabled={loading}
              className="w-full h-13 bg-secondary hover:bg-blue-600 text-white text-sm sm:text-base font-bold rounded-2xl shadow-lg shadow-blue-500/25 hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-2.5 mt-2 cursor-pointer"
            >
              {loading ? (
                <span className="material-symbols-outlined animate-spin text-xl">progress_activity</span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-xl">person_add</span>
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            Already registered?{' '}
            <Link to="/login" className="text-secondary font-bold hover:underline">
              Sign In Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ id, label, error, ...props }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label} {props.required && <span className="text-rose-500">*</span>}
      </label>
      <input
        id={id}
        {...props}
        className="w-full h-13 px-4.5 bg-slate-50 text-slate-800 text-sm sm:text-base rounded-2xl border border-slate-200 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none transition-all placeholder:text-slate-400"
      />
      {error && <span className="text-xs font-bold text-rose-600 block">{error}</span>}
    </div>
  )
}
