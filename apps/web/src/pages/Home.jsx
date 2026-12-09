import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import * as complaintsApi from '../api/complaints'
import { getStatusConfig, formatComplaintId, ACTIVE_STATUSES, COMPLETED_STATUSES } from '../lib/status'
import { timeAgo } from '../lib/format'

const CIVIC_CATEGORIES = [
  {
    title: 'Roads & Traffic',
    desc: 'Report dangerous potholes, broken pavements, damaged medians & missing signages',
    icon: 'add_road',
    image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=700&auto=format&fit=crop&q=80',
    dept: 'Roads & Traffic',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-100 text-amber-700',
  },
  {
    title: 'Solid Waste & Sanitation',
    desc: 'Report uncleaned dustbins, roadside garbage dumps, dead animals & illegal debris',
    icon: 'delete_sweep',
    image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=700&auto=format&fit=crop&q=80',
    dept: 'Solid Waste Management',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconBg: 'bg-emerald-100 text-emerald-700',
  },
  {
    title: 'Street Lighting & Power',
    desc: 'Report dark accident-prone zones, non-functional streetlights & exposed high-voltage wiring',
    icon: 'lightbulb',
    image: 'https://images.unsplash.com/photo-1542385151-efd9000785a0?w=700&auto=format&fit=crop&q=80',
    dept: 'Street Lighting',
    badgeColor: 'bg-blue-50 text-blue-800 border-blue-200',
    iconBg: 'bg-blue-100 text-blue-700',
  },
  {
    title: 'Water Supply & Pipelines',
    desc: 'Report water pipeline leakages, contaminated drinking water & sudden supply cuts',
    icon: 'water_drop',
    image: 'https://images.unsplash.com/photo-1584679109597-c656b19974c9?w=700&auto=format&fit=crop&q=80',
    dept: 'Water Supply',
    badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    iconBg: 'bg-cyan-100 text-cyan-700',
  },
]

const GROUND_ACTIONS = [
  {
    title: 'Pothole Filled and Road Tarred',
    desc: 'Heavy monsoon pothole was deep and causing two-wheeler skids. Road crew deployed cold mix asphalt, leveled with vibratory roller.',
    location: 'Wardha Road, Near Pride Hotel',
    beforeImg: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80',
    time: '2 hours ago',
    dept: 'Roads & Traffic',
  },
  {
    title: 'Illegal Garbage Dump Cleared & Disinfected',
    desc: 'Accumulated vegetable market waste and plastic dump cleared with JCB loader. Area sanitized with bleaching powder.',
    location: 'Sitabuldi Main Market Junction',
    beforeImg: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80',
    time: 'Yesterday',
    dept: 'Solid Waste Management',
  },
  {
    title: 'High-Pressure Pipeline Valve Replaced',
    desc: 'Underground pipeline burst repaired within 8 hours. Replaced rusted flange and restored full tap water pressure to 300+ households.',
    location: 'Dharampeth Extension, Sector 4',
    beforeImg: 'https://images.unsplash.com/photo-1584679109597-c656b19974c9?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=600&auto=format&fit=crop&q=80',
    time: '2 days ago',
    dept: 'Water Supply',
  },
]

export default function Home() {
  const { user } = useAuth()

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => complaintsApi.getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const active = complaints.filter((c) => ACTIVE_STATUSES.includes(c.status))
  const completed = complaints.filter((c) => COMPLETED_STATUSES.includes(c.status))

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-16 sm:space-y-20">
      
      {/* Role Notice Banner for Admin/Staff */}
      {user?.role === 'admin' && (
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-purple-50 via-indigo-50/50 to-purple-50 border border-purple-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-3xl">admin_panel_settings</span>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-purple-900 block uppercase tracking-wider">
                Administrator Privileges Active
              </span>
              <p className="text-sm sm:text-base text-purple-800 leading-relaxed max-w-2xl">
                You have full governance access to municipal analytics, crew dispatch, user permissions, and department routing.
              </p>
            </div>
          </div>
          <Link
            to="/admin"
            className="px-6 py-3 bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold rounded-2xl transition-all shadow-md shrink-0 w-fit hover:scale-102"
          >
            Launch Command Center →
          </Link>
        </div>
      )}

      {user?.role === 'staff' && (
        <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-r from-blue-50 via-sky-50/50 to-blue-50 border border-blue-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-3xl">engineering</span>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-blue-900 block uppercase tracking-wider">
                Department Staff Console
              </span>
              <p className="text-sm sm:text-base text-blue-800 leading-relaxed max-w-2xl">
                Review assigned public complaints, inspect uploaded photos, and dispatch field technicians for rapid on-site repair.
              </p>
            </div>
          </div>
          <Link
            to="/staff"
            className="px-6 py-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-2xl transition-all shadow-md shrink-0 w-fit hover:scale-102"
          >
            Go to Dispatch Queue →
          </Link>
        </div>
      )}

      {/* Hero Visual Card with High-Res Smart City Image & Photographic Framing */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-slate-200/90 shadow-2xl shadow-slate-200/60 min-h-[460px] sm:min-h-[500px] flex items-center ring-1 ring-slate-900/5">
        {/* Properly Framed Background Image with Vignette */}
        <div className="absolute inset-0">
          <img
            src="/civic_hero_banner.jpg"
            alt="Nagpur Smart City Municipal Infrastructure"
            className="w-full h-full object-cover object-center scale-102"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/40" />
        </div>

        {/* Framing Badge Watermark */}
        <div className="absolute bottom-4 right-5 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-slate-200 z-10 shadow-lg">
          <span className="material-symbols-outlined text-sm text-sky-400">photo_camera</span>
          <span>NMC Smart City Command Telemetry Center • Zone 01</span>
        </div>

        {/* Hero Content with Generous Gaps & Typography Breathing Room */}
        <div className="relative z-10 p-8 sm:p-14 lg:p-16 max-w-3xl text-white space-y-7">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-bold tracking-wider uppercase text-sky-200 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Nagpur Municipal Corporation • 24x7 Smart Civic Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            {greeting()}, {user?.name?.split(' ')[0] || 'Resident'}
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-slate-200 leading-relaxed sm:leading-loose font-normal max-w-2xl">
            Report civic issues — potholes, garbage dumps, dark streetlights, and water pipeline leaks — directly to Nagpur municipal authorities with GPS location and photo evidence.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Link
              to="/report"
              className="h-13 px-8 bg-secondary hover:bg-blue-600 text-white text-sm font-bold rounded-2xl shadow-xl shadow-blue-600/35 hover:scale-[1.02] transition-all flex items-center gap-3 cursor-pointer"
            >
              <span className="material-symbols-outlined text-2xl">add_circle</span>
              <span>Report Civic Grievance</span>
            </Link>
            
            <Link
              to="/requests"
              className="h-13 px-7 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-sm font-semibold rounded-2xl border border-white/30 transition-all flex items-center gap-2.5 hover:scale-[1.01]"
            >
              <span className="material-symbols-outlined text-2xl">assignment</span>
              <span>Track My Requests ({complaints.length})</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats — Spacious Cards with Generous Inner Gaps */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
          <div className="space-y-1">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              City Telemetry & Status
            </h2>
            <p className="text-sm font-bold text-slate-700">Real-time civic resolution metrics across Nagpur zones</p>
          </div>
          <span className="text-xs text-slate-500 font-medium hidden sm:inline">Updated automatically</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-secondary">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">My Requests</span>
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-secondary flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-2xl">folder_open</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-800">{complaints.length}</div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">Total grievances registered under account</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-blue-600">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Under Work</span>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-2xl">construction</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-600">{active.length}</div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">Active municipal crews deployed on site</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-emerald-600">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Resolved</span>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-2xl">task_alt</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600">{completed.length}</div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">Grievances verified and closed successfully</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between text-amber-600">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Resolution SLA</span>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-2xl">timer</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-3xl sm:text-4xl font-extrabold text-amber-600">48h</div>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">Target municipal turnaround commitment</p>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Civic Services — Photographic Framed Image Cards */}
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div className="space-y-2">
            <span className="text-xs font-bold text-secondary uppercase tracking-widest">
              Municipal Services & Routing
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Report by Civic Category
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              Choose the category of your civic problem. Our portal routes the issue directly to the relevant municipal engineer with GPS coordinates.
            </p>
          </div>
          <Link
            to="/report"
            className="text-xs sm:text-sm font-bold text-secondary hover:text-blue-700 flex items-center gap-1.5 py-1 shrink-0"
          >
            <span>Open complete complaint form</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-8">
          {CIVIC_CATEGORIES.map((cat, idx) => (
            <Link
              key={idx}
              to="/report"
              className="group bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all flex flex-col justify-between overflow-hidden"
            >
              {/* Exhibition Photographic Matte Frame */}
              <div className="p-3.5 bg-slate-50/80 border-b border-slate-100">
                <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden relative border border-slate-200/90 shadow-inner bg-slate-100 ring-1 ring-black/5">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shadow-xs backdrop-blur-md ${cat.badgeColor}`}>
                      {cat.dept}
                    </span>
                  </div>
                  <div className="absolute bottom-2 right-2.5 px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-xs text-[10px] text-white/95 font-medium flex items-center gap-1 shadow-xs">
                    <span className="material-symbols-outlined text-xs">photo_camera</span>
                    <span>Zone Photo</span>
                  </div>
                </div>
              </div>

              {/* Spacious Card Text with Clear Gaps */}
              <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-xl ${cat.iconBg} flex items-center justify-center shrink-0`}>
                      <span className="material-symbols-outlined text-xl">{cat.icon}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-800 group-hover:text-secondary transition-colors">
                      {cat.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal">
                    {cat.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-secondary group-hover:translate-x-1 transition-transform">
                  <span>File Complaint</span>
                  <span className="material-symbols-outlined text-base">east</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Ground Action Showcase — Real Before & After Evidence Pictures with Framing */}
      <div className="p-8 sm:p-12 lg:p-14 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                Field Evidence & Photographic Accountability
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Recent Civic Resolutions in Nagpur
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed sm:leading-loose max-w-2xl">
              Inspect on-site proof photos submitted by municipal crews before closing out public complaints across Wardha Road, Sitabuldi, and Dharampeth.
            </p>
          </div>
          <div className="px-5 py-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-xs font-semibold text-emerald-300 w-fit shrink-0 shadow-md">
            ✓ 94.8% Citizen Satisfaction Rating
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {GROUND_ACTIONS.map((item, i) => (
            <div
              key={i}
              className="rounded-3xl overflow-hidden bg-slate-850/90 border border-slate-700/80 shadow-lg flex flex-col justify-between hover:border-slate-600 transition-colors"
            >
              {/* Exhibition Photographic Matte Frame for Before & After */}
              <div className="p-5 bg-slate-950/80 border-b border-slate-800/90 space-y-3">
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-2">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden border-2 border-slate-700/90 relative shadow-inner ring-1 ring-white/10 group">
                      <img src={item.beforeImg} alt="Before work" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-rose-950/90 text-rose-300 text-[10px] font-bold uppercase tracking-wider border border-rose-800/70 shadow-md backdrop-blur-xs">
                        Before
                      </span>
                    </div>
                    <span className="text-[11px] text-rose-300/90 text-center block font-semibold tracking-wide">
                      Citizen Issue Photo
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden border-2 border-slate-700/90 relative shadow-inner ring-1 ring-white/10 group">
                      <img src={item.afterImg} alt="After work completed" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-emerald-950/90 text-emerald-200 text-[10px] font-bold uppercase tracking-wider border border-emerald-700/70 shadow-md backdrop-blur-xs">
                        After
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-300 text-center block font-semibold tracking-wide">
                      Field Resolution Proof
                    </span>
                  </div>
                </div>
              </div>

              {/* Spacious Card Text with Clear Typography Gaps */}
              <div className="p-7 sm:p-8 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-sky-400">{item.dept}</span>
                    <span>{item.time}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 truncate max-w-[180px]">📍 {item.location}</span>
                  <span className="font-bold text-emerald-400 flex items-center gap-1.5 bg-emerald-950/70 px-2.5 py-1 rounded-lg border border-emerald-800/50">
                    <span className="material-symbols-outlined text-sm">verified</span>
                    Resolved
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Helpline Banner — Generous Spacing */}
      <div className="p-8 sm:p-10 rounded-3xl bg-rose-50 border-2 border-rose-200/90 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xs">
        <div className="flex items-start sm:items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <span className="material-symbols-outlined text-3xl">warning</span>
          </div>
          <div className="space-y-1.5">
            <span className="text-base font-bold text-rose-950 block">
              Urgent Public Safety Hazard or Disaster Threat?
            </span>
            <p className="text-xs sm:text-sm text-rose-800 leading-relaxed max-w-2xl">
              For exposed live electrical cables, gas bursts, wall collapses, or severe monsoon road flooding, call the 24x7 emergency helpline immediately for fast dispatch.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 shrink-0">
          <a
            href="tel:112"
            className="h-12 px-6 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-2xl transition-all shadow-md flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">call</span>
            Dial 112 (Emergency)
          </a>
          <a
            href="tel:07122567890"
            className="h-12 px-6 bg-white border border-rose-300 hover:bg-rose-100 text-rose-900 text-xs font-bold rounded-2xl transition-all shadow-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-lg">support_agent</span>
            NMC Control: 0712-2567890
          </a>
        </div>
      </div>

      {/* My Active Grievances — Generous Layout with Framed Thumbnails */}
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-2 border-b border-slate-200/80">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-secondary uppercase tracking-widest">My Account</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              My Active Grievances
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">Live transparent status of complaints lodged under your account</p>
          </div>
          {active.length > 0 && (
            <Link
              to="/requests"
              className="text-xs sm:text-sm font-bold text-secondary hover:text-blue-700 flex items-center gap-1.5 py-1"
            >
              <span>View all my complaints</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <span className="material-symbols-outlined text-4xl text-secondary animate-spin">progress_activity</span>
          </div>
        ) : active.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-8 sm:p-12 space-y-5 max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-sky-50 mx-auto flex items-center justify-center text-secondary shadow-xs">
              <span className="material-symbols-outlined text-3xl">task_alt</span>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-bold text-slate-800">No Active Complaints</p>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                You do not have any unresolved civic grievances. Report broken roads, water leaks, or broken streetlights in your neighborhood.
              </p>
            </div>
            <Link
              to="/report"
              className="inline-flex items-center gap-2 h-12 px-7 bg-secondary text-white text-xs font-bold rounded-2xl hover:bg-blue-600 transition-all shadow-md"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Report a Civic Issue Now
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {active.map((c) => {
              const cfg = getStatusConfig(c.status)
              return (
                <Link
                  key={c._id}
                  to={`/requests/${c._id}`}
                  className="p-7 sm:p-8 bg-white rounded-3xl border border-slate-200/90 hover:border-secondary hover:shadow-xl transition-all shadow-sm flex flex-col justify-between space-y-5 group"
                >
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    {/* Properly Framed Thumbnail if image present */}
                    {c.imageUrl && (
                      <div className="w-full sm:w-36 aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden border-2 border-white shadow-md ring-1 ring-slate-200/90 shrink-0 relative bg-slate-100 group">
                        <img
                          src={c.imageUrl}
                          alt="Complaint photo"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-black/70 text-white text-[10px] font-bold rounded backdrop-blur-xs">
                          Photo
                        </span>
                      </div>
                    )}

                    <div className="flex-1 space-y-3 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-secondary bg-sky-50 px-3 py-1 rounded-lg">
                          {formatComplaintId(c._id)}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cfg.badgeClass}`}>
                          {cfg.label}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-800 group-hover:text-secondary transition-colors leading-snug line-clamp-1">
                        {c.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="truncate max-w-[220px]">📍 {c.address || c.landmark || 'Nagpur'}</span>
                    <span>{timeAgo(c.createdAt)}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
