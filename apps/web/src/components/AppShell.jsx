import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import site from '../config/site'

const NAV_ITEMS = {
  citizen: [
    { to: '/',          icon: 'home',            label: 'Home' },
    { to: '/requests',  icon: 'assignment',      label: 'My Requests' },
    { to: '/report',    icon: 'add_circle',      label: 'Report Issue' },
    { to: '/profile',   icon: 'person',          label: 'Profile' },
  ],
  staff: [
    { to: '/staff',              icon: 'dashboard',       label: 'Dispatch Console' },
    { to: '/staff/queue',        icon: 'inbox',           label: 'Triage Queue' },
    { to: '/requests',           icon: 'assignment',      label: 'All Grievances' },
    { to: '/report',             icon: 'add_circle',      label: 'Lodge Issue' },
    { to: '/profile',            icon: 'person',          label: 'Profile' },
  ],
  field_worker: [
    { to: '/work',               icon: 'engineering',     label: 'Work Orders' },
    { to: '/profile',            icon: 'person',          label: 'Profile' },
  ],
  admin: [
    { to: '/admin',              icon: 'admin_panel_settings', label: 'Command Center' },
    { to: '/requests',           icon: 'assignment',           label: 'All Complaints' },
    { to: '/admin/users',        icon: 'people',               label: 'Users & Crews' },
    { to: '/admin/departments',  icon: 'domain',               label: 'Departments' },
    { to: '/admin/categories',   icon: 'category',             label: 'Categories' },
    { to: '/report',             icon: 'add_circle',           label: 'Lodge Issue' },
    { to: '/profile',            icon: 'person',               label: 'Profile' },
  ],
}

const ROLE_NAME = {
  admin: 'Administrator',
  staff: 'Municipal Staff',
  field_worker: 'Field Worker',
  citizen: 'Citizen Resident',
}

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const items = NAV_ITEMS[user?.role] || NAV_ITEMS.citizen

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50/40 to-slate-100 text-on-surface antialiased flex flex-col md:flex-row p-0 md:p-3 lg:p-4 gap-0 md:gap-4">
      {/* Sidebar — Desktop Floating Card (>= 768px) */}
      <aside className="hidden md:flex flex-col w-[265px] bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200/90 shadow-md shadow-slate-200/60 p-5 shrink-0 sticky top-4 h-[calc(100vh-2rem)] z-30">
        {/* Brand / Logo */}
        <div className="px-2 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 flex items-center justify-center shadow-sm shrink-0">
            <span className="text-white font-extrabold text-sm tracking-wider">{site.shortName}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-black text-secondary uppercase tracking-widest leading-none">
              {site.cityName}
            </span>
            <span className="text-sm font-bold text-slate-800 truncate leading-tight mt-0.5">
              {site.name}
            </span>
          </div>
        </div>

        {/* Role Badge Card */}
        <div className="mb-5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-sky-50/80 to-slate-50 border border-sky-100 flex items-center justify-between shadow-xs">
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                Logged in as
              </span>
              <span className="text-xs font-bold text-secondary truncate">
                {ROLE_NAME[user?.role] || 'Citizen Resident'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-100/80 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex flex-col gap-1.5 flex-1 overflow-y-auto pr-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/' || item.to === '/staff' || item.to === '/work' || item.to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-secondary text-white shadow-sm shadow-blue-500/20 translate-x-1'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User profile card & Logout footer */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-secondary to-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs shadow-xs">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Sign Out"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area — Floating Workspace Card */}
      <div className="flex-1 flex flex-col min-h-screen md:min-h-[calc(100vh-2rem)] min-w-0 bg-white/85 backdrop-blur-xl md:rounded-3xl md:border md:border-slate-200/80 md:shadow-md md:shadow-slate-200/50 overflow-hidden">
        {/* Desktop Top Header Bar */}
        <header className="hidden md:flex items-center justify-between px-6 py-3.5 border-b border-slate-100/90 bg-white/70 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-100/80 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Nagpur Municipal Portal</span>
              <span className="text-slate-300">•</span>
              <span className="text-secondary font-bold">Smart City 24x7</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <NavLink
              to="/report"
              className="px-4 py-1.5 bg-gradient-to-r from-secondary to-blue-600 text-white text-xs font-bold rounded-xl hover:shadow-md hover:shadow-blue-500/20 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">add_circle</span>
              Report Civic Issue
            </NavLink>
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200 text-xs">
              <span className="font-bold text-slate-700">{user?.name?.split(' ')[0]}</span>
              <span className="text-[10px] uppercase font-bold text-secondary bg-secondary-fixed px-2 py-0.5 rounded-full">
                {user?.role}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile Header (< 768px) — Floating Pill */}
        <header className="md:hidden sticky top-2 z-40 mx-3 mt-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/80 shadow-sm px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 -ml-1.5 text-slate-700 rounded-xl hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <span className="material-symbols-outlined text-2xl">menu</span>
            </button>
            <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center shadow-xs">
              <span className="text-white text-xs font-bold">{site.shortName}</span>
            </div>
            <span className="text-sm font-bold text-slate-800 truncate">{site.name}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed">
              {ROLE_NAME[user?.role]?.split(' ')[0]}
            </span>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-500 hover:text-red-600"
              title="Sign Out"
            >
              <span className="material-symbols-outlined text-xl">logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Slide-out Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col p-5 z-10 animate-in slide-in-from-left duration-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{site.shortName}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-secondary uppercase">{site.cityName}</span>
                    <span className="text-xs font-bold text-slate-800">{site.name}</span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-800"
                >
                  <span className="material-symbols-outlined text-xl">close</span>
                </button>
              </div>

              <div className="mb-4 p-2.5 rounded-xl bg-sky-50 text-xs">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Logged In Role</span>
                <span className="font-bold text-secondary">{ROLE_NAME[user?.role] || 'Citizen'}</span>
              </div>

              <nav className="flex flex-col gap-1.5 flex-1 overflow-y-auto">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    end={item.to === '/' || item.to === '/staff' || item.to === '/work' || item.to === '/admin'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-secondary text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`
                    }
                  >
                    <span className="material-symbols-outlined text-xl">{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-secondary text-white font-bold flex items-center justify-center text-xs">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{user?.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                  title="Logout"
                >
                  <span className="material-symbols-outlined text-xl">logout</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page Content Outlet */}
        <main className="flex-1 w-full overflow-y-auto">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar (< 768px) — Floating Pill Bar */}
        <nav className="md:hidden fixed bottom-3 inset-x-3 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-2xl flex items-center justify-around h-16 pb-safe z-30 shadow-xl shadow-slate-300/40">
          {items.slice(0, 4).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/' || item.to === '/staff' || item.to === '/work' || item.to === '/admin'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-1.5 transition-colors ${
                  isActive ? 'text-secondary font-bold' : 'text-slate-500 hover:text-slate-800 font-medium'
                }`
              }
            >
              <span className="material-symbols-outlined text-2xl">{item.icon}</span>
              <span className="text-[10px] truncate max-w-[64px]">{item.label}</span>
            </NavLink>
          ))}
          {items.length > 4 && (
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex flex-col items-center gap-1 px-3 py-1.5 text-slate-500 hover:text-slate-800 font-medium"
            >
              <span className="material-symbols-outlined text-2xl">more_horiz</span>
              <span className="text-[10px]">More</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  )
}
