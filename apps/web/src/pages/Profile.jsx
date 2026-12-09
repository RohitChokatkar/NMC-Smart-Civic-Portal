/**
 * Profile page
 */
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { formatRole } from '../lib/format'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '??'

  const handleLogout = () => { logout(); navigate('/login', { replace: true }) }

  return (
    <div className="w-full max-w-2xl mx-auto px-6 sm:px-10 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      <div className="space-y-2 pb-4 border-b border-slate-200/80">
        <span className="text-xs font-bold text-secondary uppercase tracking-widest">Resident Credentials</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Account Profile</h1>
        <p className="text-sm text-slate-500">Manage your municipal identity and registered contact information</p>
      </div>

      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 shadow-sm flex flex-col items-center gap-6">
        {/* Avatar */}
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-secondary to-blue-600 flex items-center justify-center text-white text-2xl font-black shadow-md ring-4 ring-sky-100">
          <span>{initials}</span>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{user?.name}</h2>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-secondary-fixed text-on-secondary-fixed">
            {formatRole(user?.role)}
          </span>
        </div>

        <div className="w-full border-t border-slate-100 my-2" />

        <div className="w-full flex flex-col gap-4">
          <InfoRow icon="email" label="Official Email Address" value={user?.email} />
          <InfoRow icon="phone" label="Registered Mobile" value={user?.phone} />
          <InfoRow icon="badge" label="Portal Authority Role" value={formatRole(user?.role)} />
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <button
          onClick={handleLogout}
          className="w-full h-13 rounded-2xl border-2 border-rose-200 bg-rose-50/50 text-rose-700 text-sm font-bold hover:bg-rose-100 hover:border-rose-300 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          Sign Out of Account
        </button>
        <p className="text-center text-xs text-slate-400">Nagpur Municipal Corporation • Smart Civic Portal</p>
      </div>
    </div>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/80 border border-slate-100">
      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-secondary shrink-0 shadow-xs">
        <span className="material-symbols-outlined text-xl">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="text-sm sm:text-base font-semibold text-slate-800 truncate">{value || '—'}</p>
      </div>
    </div>
  )
}
