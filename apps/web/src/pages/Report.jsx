/**
 * Report Issue page — multi-step wizard with map
 */
import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import * as categoriesApi from '../api/categories'
import * as complaintsApi from '../api/complaints'
import { formatComplaintId } from '../lib/status'
import { toGeoJSON, isInsideIndia } from '../lib/geo'
import { compressImage, SAMPLE_CIVIC_PHOTOS } from '../lib/image'
import site from '../config/site'

// Fix Leaflet default marker icon in Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const CATEGORY_ICONS = {
  'road': '🛣️', 'pothole': '🛣️', 'street': '💡', 'light': '💡',
  'garbage': '🗑️', 'sanitation': '🗑️', 'water': '💧', 'drain': '🚰',
  'sewage': '🚰', 'safety': '🛡️', 'public': '🛡️', 'park': '🌳',
}
function getCatIcon(name) {
  if (!name) return '📋'
  const lower = name.toLowerCase()
  for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
    if (lower.includes(key)) return icon
  }
  return '📋'
}

function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      if (isInsideIndia(e.latlng.lat, e.latlng.lng)) {
        setPosition([e.latlng.lat, e.latlng.lng])
      }
    },
  })
  return position ? <Marker position={position} /> : null
}

export default function Report() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInputRef = useRef(null)
  const [step, setStep] = useState(1)
  const [categoryId, setCategoryId] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [landmark, setLandmark] = useState('')
  const [position, setPosition] = useState(site.defaultMapCenter)
  const [imageUrl, setImageUrl] = useState('')
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const [errors, setErrors] = useState({})
  const [submittedId, setSubmittedId] = useState(null)

  const { data: categories, isLoading: catLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getCategories(),
    select: (res) => res.data?.categories || [],
  })

  const submitMutation = useMutation({
    mutationFn: (data) => complaintsApi.createComplaint(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['complaints'] })
      setSubmittedId(res.data?.complaint?._id || '')
      setStep(3)
    },
  })

  const useGPS = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        if (isInsideIndia(latitude, longitude)) {
          setPosition([latitude, longitude])
        }
      },
      () => {},
      { enableHighAccuracy: true }
    )
  }

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setIsProcessingImage(true)
      const compressed = await compressImage(file, 1000, 0.75)
      setImageUrl(compressed)
    } catch (err) {
      alert(err.message || 'Failed to process image')
    } finally {
      setIsProcessingImage(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const validateStep1 = () => {
    const errs = {}
    if (!categoryId) errs.category = 'Select a category'
    if (title.trim().length < 5) errs.title = 'Title must be at least 5 characters'
    if (description.trim().length < 10) errs.description = 'Description must be at least 10 characters'
    if (!isInsideIndia(position[0], position[1])) errs.location = 'Location must be within India'
    setErrors(errs)
    if (Object.keys(errs).length === 0) setStep(2)
  }

  const handleSubmit = () => {
    const fullDesc = landmark.trim()
      ? `${description.trim()}\n\nLandmark: ${landmark.trim()}`
      : description.trim()

    submitMutation.mutate({
      category: categoryId,
      title: title.trim(),
      description: fullDesc,
      location: toGeoJSON({ lat: position[0], lng: position[1] }),
      imageUrl: imageUrl || undefined,
    })
  }

  const selectedCategory = categories?.find((c) => c._id === categoryId)

  // ── Step 3: Success ──
  if (step === 3) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16 flex flex-col items-center text-center gap-4">
        <div className="w-20 h-20 rounded-full bg-status-emerald-bg flex items-center justify-center mb-2">
          <span className="material-symbols-outlined text-4xl text-status-emerald">check_circle</span>
        </div>
        <h1 className="text-headline-lg-mobile text-on-surface">Complaint Submitted!</h1>
        <p className="text-headline-md text-secondary tabular-nums">{formatComplaintId(submittedId)}</p>
        <p className="text-body-md text-on-surface-variant max-w-sm">
          NMC will review and dispatch local crews within 24–48 business hours.
        </p>
        <div className="flex gap-3 mt-4">
          <Link
            to={`/requests/${submittedId}`}
            className="h-12 px-6 bg-primary text-on-primary text-label-lg rounded-lg flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            View Request
          </Link>
          <Link
            to="/requests"
            className="h-12 px-6 bg-surface-container text-on-surface text-label-lg rounded-lg border border-outline-variant flex items-center gap-2 hover:bg-surface-container-high transition-colors"
          >
            All Requests
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12 pb-36 md:pb-16 space-y-8 sm:space-y-10">
      {/* Wizard Progress Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Nagpur Public Grievance Submission • Step {step} of 3
          </span>
          <span className="text-xs font-bold text-secondary bg-sky-50 px-3 py-1 rounded-full">
            {step === 1 ? '1. Issue Details & Location' : '2. Verification & Official Filing'}
          </span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full bg-secondary rounded-full transition-all duration-500"
            style={{ width: step === 1 ? '50%' : '100%' }}
          />
        </div>
      </div>

      {/* ── Step 1: Incident Details ── */}
      {step === 1 && (
        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/90 shadow-sm space-y-8 sm:space-y-10">
          <div className="space-y-2 pb-4 border-b border-slate-100">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Report a Civic Issue or Infrastructure Hazard
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Submit municipal grievances with exact location coordinates and photo documentation for priority triage.
            </p>
          </div>

          {/* Category Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-800 tracking-wide">
                Civic Category <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-400">Select department jurisdiction</span>
            </div>

            {catLoading ? (
              <div className="py-6 flex items-center justify-center">
                <span className="material-symbols-outlined animate-spin text-secondary text-2xl">progress_activity</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {(categories || []).map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => { setCategoryId(cat._id); setErrors((e) => ({ ...e, category: undefined })) }}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                      categoryId === cat._id
                        ? 'bg-secondary text-white border-secondary shadow-md scale-[1.01]'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{getCatIcon(cat.name)}</span>
                    <span className="text-xs sm:text-sm font-bold truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
            {errors.category && <p className="text-xs font-bold text-rose-600">{errors.category}</p>}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-800 tracking-wide">
                Complaint Title <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-400 tabular-nums">{title.length}/150 characters</span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Deep dangerous pothole causing scooter accidents"
              maxLength={150}
              className="w-full h-13 px-4 bg-slate-50 text-slate-900 text-sm sm:text-base rounded-2xl border border-slate-200 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none transition-all placeholder:text-slate-400"
            />
            {errors.title && <p className="text-xs font-bold text-rose-600">{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-800 tracking-wide">
                Detailed Description <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-400 tabular-nums">{description.length}/2000 characters</span>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue, its severity, how long it has persisted, and any safety hazards..."
              maxLength={2000}
              rows={4}
              className="w-full p-4 bg-slate-50 text-slate-900 text-sm sm:text-base rounded-2xl border border-slate-200 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none resize-none leading-relaxed transition-all placeholder:text-slate-400"
            />
            {errors.description && <p className="text-xs font-bold text-rose-600">{errors.description}</p>}
          </div>

          {/* Map Location */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-800 tracking-wide flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-lg">location_on</span>
                <span>Pinpoint Exact Location <span className="text-rose-500">*</span></span>
              </label>
              <button
                type="button"
                onClick={useGPS}
                className="text-xs font-bold text-secondary bg-sky-50 px-3 py-1.5 rounded-xl border border-sky-100 flex items-center gap-1.5 hover:bg-sky-100 transition-colors"
              >
                <span className="material-symbols-outlined text-base">my_location</span>
                <span>Use Current GPS</span>
              </button>
            </div>

            <div className="h-[280px] rounded-3xl overflow-hidden border-2 border-slate-200 shadow-inner relative ring-1 ring-slate-900/5">
              <MapContainer
                center={position}
                zoom={site.defaultMapZoom}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                />
                <LocationPicker position={position} setPosition={setPosition} />
              </MapContainer>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 font-medium px-1">
              <span>📍 Coordinates: {position[0].toFixed(5)}°N, {position[1].toFixed(5)}°E</span>
              <span>Tap or click anywhere on the map to reposition pin</span>
            </div>
            {errors.location && <p className="text-xs font-bold text-rose-600">{errors.location}</p>}
          </div>

          {/* Landmark */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-800 tracking-wide">
              Landmark / Building Name <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g., Near Dharampeth Coffee House, opposite Metro Pillar 42"
              className="w-full h-13 px-4 bg-slate-50 text-slate-900 text-sm sm:text-base rounded-2xl border border-slate-200 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 focus:outline-none transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Photo Evidence Upload with Authentic Photographic Framing */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <label className="text-sm font-bold text-slate-800 tracking-wide flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-lg">add_a_photo</span>
                  <span>Photo Evidence</span>
                  <span className="text-xs font-normal text-slate-500">(recommended for fast dispatch)</span>
                </label>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Clear images of broken asphalt, garbage dumps, or water leakages speed up crew assignment by 70%.
                </p>
              </div>

              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 shrink-0"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                  <span>Remove Photo</span>
                </button>
              )}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              capture="environment"
              onChange={handleImageFileChange}
              className="hidden"
            />

            {imageUrl ? (
              /* Photographic Exhibition Framed Container */
              <div className="p-4 sm:p-5 bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-3xl border-2 border-slate-200/90 shadow-md space-y-3.5">
                <div className="flex items-center justify-between text-xs text-slate-600 font-bold px-1">
                  <span className="flex items-center gap-1.5 text-emerald-800">
                    <span className="material-symbols-outlined text-base text-emerald-600">verified</span>
                    Photo Processed & Geotag Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-secondary hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">photo_camera</span>
                    <span>Change Photo</span>
                  </button>
                </div>

                {/* Framed Viewport */}
                <div className="aspect-video sm:aspect-[16/9] max-h-72 w-full rounded-2xl overflow-hidden border-2 border-slate-300 shadow-inner relative ring-1 ring-black/5 bg-slate-900 group">
                  <img
                    src={imageUrl}
                    alt="Incident evidence"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-xs text-white text-[10px] font-mono tracking-wider shadow-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-xs text-sky-400">pin_drop</span>
                    <span>On-Site Citizen Upload</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Framed Dropzone with Sample Selector */
              <div className="space-y-3">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 hover:border-secondary rounded-3xl p-8 sm:p-10 text-center cursor-pointer bg-slate-50/70 hover:bg-slate-50 transition-all flex flex-col items-center justify-center gap-3 group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-secondary flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                    {isProcessingImage ? (
                      <span className="material-symbols-outlined text-3xl animate-spin">progress_activity</span>
                    ) : (
                      <span className="material-symbols-outlined text-3xl">photo_camera</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-bold text-slate-800">
                      {isProcessingImage ? 'Optimizing photo for municipal portal...' : 'Click to Upload or Take a Photo'}
                    </p>
                    <p className="text-xs text-slate-500">
                      Supports JPG, PNG, WEBP (auto-compressed for smooth upload)
                    </p>
                  </div>
                </div>

                {/* Quick Sample Selector with Framed Chips */}
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-1">
                    Quick Sample Tests:
                  </span>
                  <button
                    type="button"
                    onClick={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.pothole)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs border border-slate-200 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    🛣️ Road Pothole
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.garbage)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs border border-slate-200 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    🗑️ Garbage Dump
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.streetlight)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs border border-slate-200 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    💡 Streetlight Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.water_leak)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs border border-slate-200 shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    💧 Pipeline Leak
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Continue Button */}
          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={validateStep1}
              className="w-full h-14 bg-secondary hover:bg-blue-600 text-white text-base font-bold rounded-2xl shadow-lg shadow-blue-600/30 hover:scale-[1.01] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span>Continue to Verification & Review</span>
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Step 2: Review & Submit ── */}
      {step === 2 && (
        <div className="bg-white rounded-3xl p-7 sm:p-10 border border-slate-200/90 shadow-sm space-y-8">
          <div className="space-y-2 pb-4 border-b border-slate-100">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Verify Complaint Details
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Please double-check all grievance information before final submission to the municipal department.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200/80">
            <ReviewField label="Civic Category" value={selectedCategory?.name || '—'} />
            <ReviewField label="Complaint Title" value={title} />
            <ReviewField label="Detailed Description" value={description} span />
            <ReviewField label="GPS Geotag Location" value={`${position[0].toFixed(5)}°N, ${position[1].toFixed(5)}°E`} />
            {landmark && <ReviewField label="Landmark" value={landmark} />}
            
            {imageUrl && (
              <div className="sm:col-span-2 space-y-2 pt-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Attached Photographic Proof
                </p>
                <div className="aspect-video sm:w-96 rounded-2xl overflow-hidden border-2 border-slate-200 shadow-md">
                  <img src={imageUrl} alt="Attached incident evidence" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>

          {submitMutation.isError && (
            <div className="p-4 rounded-2xl bg-rose-50 text-rose-800 border border-rose-200 text-xs sm:text-sm font-semibold flex items-center gap-3">
              <span className="material-symbols-outlined text-xl shrink-0">error</span>
              <span>{submitMutation.error?.message || 'Failed to submit complaint. Please try again.'}</span>
            </div>
          )}

          <div className="space-y-4 pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitMutation.isPending}
              className="w-full h-14 bg-secondary hover:bg-blue-600 text-white text-base font-bold rounded-2xl shadow-lg shadow-blue-600/30 hover:scale-[1.01] transition-all disabled:opacity-50 flex items-center justify-center gap-3 cursor-pointer"
            >
              {submitMutation.isPending ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-2xl">progress_activity</span>
                  <span>Submitting to Municipal Servers...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-2xl">send</span>
                  <span>Confirm & Submit Complaint to NMC</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-center text-sm font-bold text-slate-500 hover:text-slate-800 py-2 transition-colors cursor-pointer"
            >
              ← Back to Edit Details
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ReviewField({ label, value, span }) {
  return (
    <div className={`space-y-1 ${span ? 'sm:col-span-2' : ''}`}>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{value}</p>
    </div>
  )
}
