/**
 * Report Issue Screen — 3-Step Civic Complaint Wizard
 * Step 1: Category, Severity, Title, Description, Photo Evidence, GPS & Landmarks
 * Step 2: Verification & Review
 * Step 3: Success Confirmation with Reference Code
 */
import { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import * as Location from 'expo-location'
import { getCategories, createComplaint } from '../api/endpoints'
import { formatComplaintId } from '../lib/helpers'
import { NAGPUR_LOCATIONS } from '../lib/mockData'
import {
  pickImageFromGallery,
  takePhotoWithCamera,
  SAMPLE_CIVIC_PHOTOS,
} from '../lib/image'
import { colors, spacing, typography, radii, shadows } from '../theme'

const DEFAULT_NAGPUR = { latitude: 21.1458, longitude: 79.0882 }

const PRIORITY_OPTIONS = [
  { level: 'Normal', label: 'Standard Civic Issue', emoji: '🟢' },
  { level: 'High', label: 'Severe Obstruction', emoji: '🟠' },
  { level: 'Urgent', label: 'Urgent Hazard', emoji: '🔴' },
]

export default function ReportScreen({ route, navigation }) {
  const queryClient = useQueryClient()
  const [step, setStep] = useState(1)

  // Preselected category if navigated from Home quick chip
  const preselected = route.params?.preselectedCategory

  // Form state
  const [categoryId, setCategoryId] = useState(preselected || null)
  const [priority, setPriority] = useState('Normal')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [landmark, setLandmark] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlText, setUrlText] = useState('')
  const [location, setLocation] = useState(DEFAULT_NAGPUR)
  const [locationName, setLocationName] = useState('Nagpur Central (Default)')
  const [gpsLoading, setGpsLoading] = useState(false)
  const [submittedId, setSubmittedId] = useState(null)

  const { data: categories, isLoading: catLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories(),
    select: (res) => res.data?.categories || [],
  })

  useEffect(() => {
    if (preselected && categories?.length) {
      const match = categories.find((c) => c._id === preselected)
      if (match) setCategoryId(match._id)
    }
  }, [preselected, categories])

  const submitMutation = useMutation({
    mutationFn: (payload) => createComplaint(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries(['complaints'])
      queryClient.invalidateQueries(['complaints', 'summary'])
      setSubmittedId(res.data?.complaint?._id || '')
      setStep(3)
    },
    onError: (err) => Alert.alert('Submission Error', err.message || 'Failed to submit complaint'),
  })

  const useGPS = async () => {
    setGpsLoading(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission Required',
          'Please allow location access to auto-pin your GPS coordinates.'
        )
        return
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
      const { latitude, longitude } = pos.coords
      setLocation({ latitude, longitude })
      setLocationName('GPS Auto-Locked')
      Alert.alert('GPS Location Locked', `Coordinates: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`)
    } catch {
      Alert.alert('GPS Notice', 'Could not detect device GPS. Nagpur central coordinates retained.')
    } finally {
      setGpsLoading(false)
    }
  }

  const selectPresetLocation = (loc) => {
    setLocation({ latitude: loc.latitude, longitude: loc.longitude })
    setLocationName(loc.name)
    if (!landmark) {
      setLandmark(loc.name)
    }
  }

  const handleCameraPhoto = async () => {
    const dataUrl = await takePhotoWithCamera()
    if (dataUrl) setImageUrl(dataUrl)
  }

  const handleGalleryPhoto = async () => {
    const dataUrl = await pickImageFromGallery()
    if (dataUrl) setImageUrl(dataUrl)
  }

  const validateStep1 = () => {
    if (!categoryId) {
      Alert.alert('Category Required', 'Please select a civic issue category.')
      return
    }
    if (title.trim().length < 5) {
      Alert.alert('Title Required', 'Title must be at least 5 characters long.')
      return
    }
    if (description.trim().length < 10) {
      Alert.alert('Description Required', 'Please provide a detailed description (min 10 characters).')
      return
    }
    setStep(2)
  }

  const handleSubmit = () => {
    submitMutation.mutate({
      category: categoryId,
      title: title.trim(),
      description: description.trim(),
      priority,
      imageUrl: imageUrl || undefined,
      landmark: landmark.trim() || locationName,
      location: {
        type: 'Point',
        coordinates: [location.longitude, location.latitude], // GeoJSON [lng, lat]
      },
    })
  }

  const selectedCategory = categories?.find((c) => c._id === categoryId)

  /* ──────────────── STEP 1: FORM ──────────────── */
  if (step === 1) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Progress Header */}
        <View style={styles.stepHeader}>
          <View style={styles.stepTitleRow}>
            <Text style={styles.stepTag}>STEP 1 OF 3</Text>
            <Text style={styles.stepName}>Incident Details</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '33%' }]} />
          </View>
        </View>

        {/* Category Grid */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Select Issue Category <Text style={styles.required}>*</Text>
          </Text>
          {catLoading ? (
            <ActivityIndicator color={colors.secondary} />
          ) : (
            <View style={styles.catGrid}>
              {(categories || []).map((cat) => {
                const isSelected = categoryId === cat._id
                return (
                  <Pressable
                    key={cat._id}
                    style={[styles.catCard, isSelected && styles.catCardActive]}
                    onPress={() => setCategoryId(cat._id)}
                  >
                    <Text style={styles.catIcon}>{cat.icon || '📋'}</Text>
                    <Text
                      style={[styles.catName, isSelected && styles.catNameActive]}
                      numberOfLines={2}
                    >
                      {cat.name}
                    </Text>
                    {cat.slaHours ? (
                      <Text style={[styles.catSla, isSelected && styles.catSlaActive]}>
                        ~{cat.slaHours}h SLA
                      </Text>
                    ) : null}
                  </Pressable>
                )
              })}
            </View>
          )}
        </View>

        {/* Urgency Selector */}
        <View style={styles.section}>
          <Text style={styles.label}>Severity / Urgency</Text>
          <View style={styles.priorityRow}>
            {PRIORITY_OPTIONS.map((opt) => (
              <Pressable
                key={opt.level}
                style={[
                  styles.priorityBtn,
                  priority === opt.level && styles.priorityBtnActive,
                ]}
                onPress={() => setPriority(opt.level)}
              >
                <Text style={styles.priorityEmoji}>{opt.emoji}</Text>
                <Text
                  style={[
                    styles.priorityText,
                    priority === opt.level && styles.priorityTextActive,
                  ]}
                >
                  {opt.level}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Brief Title <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Deep pothole on outer ring road"
            placeholderTextColor={colors.outline}
            maxLength={120}
          />
          <Text style={styles.counter}>{title.length}/120</Text>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Detailed Description <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the issue, size, potential hazard to motorists or pedestrians..."
            placeholderTextColor={colors.outline}
            multiline
            numberOfLines={4}
            maxLength={1000}
            textAlignVertical="top"
          />
          <Text style={styles.counter}>{description.length}/1000</Text>
        </View>

        {/* Photo Evidence Upload Section (Matching Web Portal) */}
        <View style={styles.section}>
          <View style={styles.photoHeader}>
            <View>
              <Text style={styles.label}>
                📸 Incident Photo Evidence <Text style={styles.optionalTag}>(Recommended)</Text>
              </Text>
              <Text style={styles.photoHelper}>
                Snap or upload photos to help municipal crews inspect & dispatch repairs.
              </Text>
            </View>
            {imageUrl ? (
              <Pressable onPress={() => setImageUrl('')}>
                <Text style={styles.removePhotoText}>✕ Remove</Text>
              </Pressable>
            ) : null}
          </View>

          {imageUrl ? (
            <View style={styles.photoPreviewCard}>
              <Image source={{ uri: imageUrl }} style={styles.photoPreviewImage} resizeMode="cover" />
              <View style={styles.photoBadgeRow}>
                <View style={styles.photoBadge}>
                  <Text style={styles.photoBadgeText}>✓ Geotag Evidence Attached</Text>
                </View>
                <Pressable onPress={handleGalleryPhoto}>
                  <Text style={styles.changePhotoText}>Change Photo</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.photoUploadBox}>
              <View style={styles.photoBtnRow}>
                <Pressable style={styles.photoActionBtnPrimary} onPress={handleCameraPhoto}>
                  <Text style={styles.photoActionIcon}>📷</Text>
                  <Text style={styles.photoActionTextPrimary}>Take Photo</Text>
                </Pressable>
                <Pressable style={styles.photoActionBtn} onPress={handleGalleryPhoto}>
                  <Text style={styles.photoActionIcon}>🖼️</Text>
                  <Text style={styles.photoActionText}>Upload Gallery</Text>
                </Pressable>
                <Pressable style={styles.photoActionBtn} onPress={() => setShowUrlInput(!showUrlInput)}>
                  <Text style={styles.photoActionIcon}>🔗</Text>
                  <Text style={styles.photoActionText}>Paste URL</Text>
                </Pressable>
              </View>

              {/* Optional Direct URL Input */}
              {showUrlInput && (
                <View style={styles.urlInputRow}>
                  <TextInput
                    style={styles.urlTextInput}
                    value={urlText}
                    onChangeText={setUrlText}
                    placeholder="https://example.com/pothole.jpg"
                    placeholderTextColor={colors.outline}
                    autoCapitalize="none"
                  />
                  <Pressable
                    style={styles.urlAttachBtn}
                    onPress={() => {
                      if (urlText.trim()) {
                        setImageUrl(urlText.trim())
                        setUrlText('')
                        setShowUrlInput(false)
                      }
                    }}
                  >
                    <Text style={styles.urlAttachBtnText}>Attach</Text>
                  </Pressable>
                </View>
              )}

              {/* Quick Sample Photos Matching Web Portal */}
              <View style={styles.samplePhotosRow}>
                <Text style={styles.samplePhotosLabel}>Quick Sample Test Photos:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                  <Pressable style={styles.sampleChip} onPress={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.pothole)}>
                    <Text style={styles.sampleChipText}>🛣️ Road Pothole</Text>
                  </Pressable>
                  <Pressable style={styles.sampleChip} onPress={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.garbage)}>
                    <Text style={styles.sampleChipText}>🗑️ Garbage Dump</Text>
                  </Pressable>
                  <Pressable style={styles.sampleChip} onPress={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.streetlight)}>
                    <Text style={styles.sampleChipText}>💡 Streetlight</Text>
                  </Pressable>
                  <Pressable style={styles.sampleChip} onPress={() => setImageUrl(SAMPLE_CIVIC_PHOTOS.water_leak)}>
                    <Text style={styles.sampleChipText}>💧 Water Leak</Text>
                  </Pressable>
                </ScrollView>
              </View>
            </View>
          )}
        </View>

        {/* Location Picker */}
        <View style={styles.section}>
          <View style={styles.locHeader}>
            <Text style={styles.label}>
              Geo Location Pin <Text style={styles.required}>*</Text>
            </Text>
            <Pressable style={styles.gpsBtn} onPress={useGPS} disabled={gpsLoading}>
              {gpsLoading ? (
                <ActivityIndicator size="small" color={colors.secondary} />
              ) : (
                <Text style={styles.gpsBtnText}>📍 Auto-Detect GPS</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.coordsCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.coordsTitle}>{locationName}</Text>
              <Text style={styles.coordsSub}>
                Lat: {location.latitude.toFixed(4)}°N | Lng: {location.longitude.toFixed(4)}°E
              </Text>
            </View>
            <View style={styles.verifiedPin}>
              <Text style={{ fontSize: 16 }}>📌</Text>
            </View>
          </View>

          {/* Nagpur Landmark Presets */}
          <Text style={styles.subLabel}>Or select a common Nagpur landmark:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetsScroll}
          >
            {NAGPUR_LOCATIONS.map((loc) => (
              <Pressable
                key={loc.name}
                style={[
                  styles.presetChip,
                  locationName === loc.name && styles.presetChipActive,
                ]}
                onPress={() => selectPresetLocation(loc)}
              >
                <Text
                  style={[
                    styles.presetText,
                    locationName === loc.name && styles.presetTextActive,
                  ]}
                >
                  {loc.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Landmark */}
        <View style={styles.section}>
          <Text style={styles.label}>Nearby Landmark / Street Reference</Text>
          <TextInput
            style={styles.input}
            value={landmark}
            onChangeText={setLandmark}
            placeholder="e.g. Opposite Metro Pillar 124, Near Petrol Pump"
            placeholderTextColor={colors.outline}
          />
        </View>

        <Pressable style={styles.primaryBtn} onPress={validateStep1}>
          <Text style={styles.primaryBtnText}>Review Complaint Details →</Text>
        </Pressable>
      </ScrollView>
    )
  }

  /* ──────────────── STEP 2: REVIEW ──────────────── */
  if (step === 2) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stepHeader}>
          <View style={styles.stepTitleRow}>
            <Text style={styles.stepTag}>STEP 2 OF 3</Text>
            <Text style={styles.stepName}>Review & Dispatch</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '66%' }]} />
          </View>
        </View>

        <View style={styles.reviewCard}>
          <Text style={styles.reviewHeader}>Summary of Complaint</Text>

          {imageUrl ? (
            <View style={styles.reviewImageBlock}>
              <Image source={{ uri: imageUrl }} style={styles.reviewImage} resizeMode="cover" />
              <Text style={styles.reviewImageTag}>📸 Attached Evidence Photo</Text>
            </View>
          ) : null}

          <View style={styles.reviewItem}>
            <Text style={styles.reviewKey}>CATEGORY</Text>
            <Text style={styles.reviewVal}>
              {selectedCategory?.icon} {selectedCategory?.name || 'Civic Issue'}
            </Text>
          </View>

          <View style={styles.reviewItem}>
            <Text style={styles.reviewKey}>SEVERITY LEVEL</Text>
            <Text style={styles.reviewVal}>{priority} Priority</Text>
          </View>

          <View style={styles.reviewItem}>
            <Text style={styles.reviewKey}>TITLE</Text>
            <Text style={styles.reviewVal}>{title}</Text>
          </View>

          <View style={styles.reviewItem}>
            <Text style={styles.reviewKey}>DESCRIPTION</Text>
            <Text style={styles.reviewVal}>{description}</Text>
          </View>

          <View style={styles.reviewItem}>
            <Text style={styles.reviewKey}>LOCATION COORDINATES</Text>
            <Text style={styles.reviewVal}>
              {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E ({locationName})
            </Text>
          </View>

          {landmark ? (
            <View style={styles.reviewItem}>
              <Text style={styles.reviewKey}>LANDMARK REFERENCE</Text>
              <Text style={styles.reviewVal}>{landmark}</Text>
            </View>
          ) : null}

          <View style={styles.slaAdvisory}>
            <Text style={styles.slaAdvisoryText}>
              ⏱️ Nagpur Municipal Corporation response crews are dispatched within standard SLA (24-48 business hours).
            </Text>
          </View>
        </View>

        <Pressable
          style={[styles.primaryBtn, submitMutation.isPending && styles.btnDisabled]}
          onPress={handleSubmit}
          disabled={submitMutation.isPending}
        >
          {submitMutation.isPending ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.primaryBtnText}>✓ Confirm & Submit Complaint</Text>
          )}
        </Pressable>

        <Pressable style={styles.backBtn} onPress={() => setStep(1)}>
          <Text style={styles.backBtnText}>← Edit Complaint Details</Text>
        </Pressable>
      </ScrollView>
    )
  }

  /* ──────────────── STEP 3: SUCCESS ──────────────── */
  return (
    <View style={[styles.container, styles.successContainer]}>
      <View style={styles.successIconBadge}>
        <Text style={{ fontSize: 44 }}>✅</Text>
      </View>

      <Text style={styles.successTitle}>Complaint Successfully Registered!</Text>
      <Text style={styles.successSub}>
        Your issue has been logged into the Nagpur Municipal central dispatch queue.
      </Text>

      <View style={styles.refCard}>
        <Text style={styles.refLabel}>NMC REFERENCE TRACKING CODE</Text>
        <Text style={styles.refCode}>{formatComplaintId(submittedId)}</Text>
      </View>

      <View style={styles.nextStepsCard}>
        <Text style={styles.nextStepsTitle}>What Happens Next?</Text>
        <Text style={styles.nextStepsText}>
          1. Municipal department staff reviews and verifies the issue location.{'\n'}
          2. A designated field worker and repair crew will be assigned.{'\n'}
          3. You will receive milestone updates directly in the app.
        </Text>
      </View>

      <Pressable
        style={styles.primaryBtn}
        onPress={() => {
          setStep(1)
          setCategoryId(null)
          setTitle('')
          setDescription('')
          setLandmark('')
          setImageUrl('')
          setLocation(DEFAULT_NAGPUR)
          navigation.navigate('RequestsTab')
        }}
      >
        <Text style={styles.primaryBtnText}>Track My Complaints →</Text>
      </Pressable>

      <Pressable
        style={styles.anotherBtn}
        onPress={() => {
          setStep(1)
          setCategoryId(null)
          setTitle('')
          setDescription('')
          setLandmark('')
          setImageUrl('')
          setLocation(DEFAULT_NAGPUR)
        }}
      >
        <Text style={styles.anotherBtnText}>+ File Another Issue</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  stepHeader: { gap: spacing.xs, marginBottom: spacing.xs },
  stepTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stepTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.outline,
    letterSpacing: 0.8,
  },
  stepName: {
    ...typography.labelSm,
    color: colors.secondary,
    fontWeight: '700',
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.secondary,
    borderRadius: radii.full,
  },
  section: { gap: 6 },
  label: { ...typography.labelMd, color: colors.onSurface },
  required: { color: colors.error },
  subLabel: { ...typography.labelSm, color: colors.onSurfaceVariant, marginTop: 4 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  catCard: {
    width: '48%',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    gap: 4,
    ...shadows.sm,
  },
  catCardActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondaryFixed,
  },
  catIcon: { fontSize: 24 },
  catName: {
    ...typography.labelMd,
    color: colors.onSurface,
    fontWeight: '600',
  },
  catNameActive: { color: colors.onSecondaryFixed, fontWeight: '700' },
  catSla: { fontSize: 10, color: colors.outline },
  catSlaActive: { color: colors.secondary },
  priorityRow: { flexDirection: 'row', gap: spacing.sm },
  priorityBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 40,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  priorityBtnActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondaryFixed,
  },
  priorityEmoji: { fontSize: 14 },
  priorityText: { ...typography.labelSm, color: colors.onSurfaceVariant },
  priorityTextActive: { color: colors.secondary, fontWeight: '700' },
  input: {
    height: 48,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  textArea: { height: 100, paddingTop: 10 },
  counter: { fontSize: 10, color: colors.outline, textAlign: 'right' },

  /* Photo evidence styles */
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  removePhotoText: { fontSize: 12, color: colors.error, fontWeight: '700' },
  photoPreviewCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  photoPreviewImage: {
    width: '100%',
    height: 180,
  },
  photoBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.surfaceContainerLowest,
  },
  photoBadge: {
    backgroundColor: colors.statusEmeraldBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  photoBadgeText: { fontSize: 11, color: colors.statusEmerald, fontWeight: '700' },
  changePhotoText: { fontSize: 12, color: colors.secondary, fontWeight: '600' },
  photoUploadBox: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    gap: spacing.sm,
    ...shadows.sm,
  },
  photoBtnRow: { flexDirection: 'row', gap: spacing.sm },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  photoActionIcon: { fontSize: 18 },
  photoActionText: { fontSize: 11, fontWeight: '700', color: colors.onSurface },
  samplePhotosRow: { gap: 4, marginTop: 2 },
  samplePhotosLabel: { fontSize: 10, color: colors.outline, fontWeight: '700', textTransform: 'uppercase' },
  sampleChip: {
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  sampleChipText: { fontSize: 11, color: colors.onSurface },
  photoHelper: { fontSize: 11, color: colors.outline, marginTop: 2 },
  optionalTag: { fontSize: 10, color: colors.outline, fontWeight: 'normal' },
  photoActionBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    backgroundColor: colors.secondary,
    borderRadius: radii.lg,
  },
  photoActionTextPrimary: { fontSize: 11, fontWeight: '700', color: colors.onSecondary },
  urlInputRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  urlTextInput: {
    flex: 1,
    height: 38,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    paddingHorizontal: 8,
    fontSize: 11,
    color: colors.onSurface,
  },
  urlAttachBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urlAttachBtnText: { fontSize: 11, fontWeight: '700', color: colors.onSecondary },

  /* Location styles */
  locHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gpsBtn: { paddingVertical: 2 },
  gpsBtnText: { ...typography.labelSm, color: colors.secondary, fontWeight: '600' },
  coordsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  coordsTitle: { ...typography.labelMd, color: colors.onSurface },
  coordsSub: { ...typography.bodySm, color: colors.onSurfaceVariant, marginTop: 2 },
  verifiedPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetsScroll: { gap: spacing.xs, paddingVertical: 4 },
  presetChip: {
    backgroundColor: colors.surfaceContainerLowest,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  presetChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  presetText: { fontSize: 11, color: colors.onSurface },
  presetTextActive: { color: colors.onPrimary, fontWeight: '700' },
  primaryBtn: {
    height: 50,
    backgroundColor: colors.secondary,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    ...shadows.sm,
  },
  primaryBtnText: { ...typography.labelLg, color: colors.onSecondary, fontWeight: '700' },
  btnDisabled: { opacity: 0.6 },
  backBtn: { alignItems: 'center', paddingVertical: spacing.sm },
  backBtnText: { ...typography.labelMd, color: colors.onSurfaceVariant },
  reviewCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  reviewHeader: { ...typography.headlineSm, color: colors.onSurface },
  reviewImageBlock: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  reviewImage: { width: '100%', height: 160 },
  reviewImageTag: {
    fontSize: 10,
    color: colors.onSurfaceVariant,
    fontWeight: '700',
    padding: spacing.xs,
    textAlign: 'center',
  },
  reviewItem: { gap: 2 },
  reviewKey: { fontSize: 10, fontWeight: '700', color: colors.outline, letterSpacing: 0.8 },
  reviewVal: { ...typography.bodyMd, color: colors.onSurface },
  slaAdvisory: {
    backgroundColor: colors.surfaceContainerLow,
    padding: spacing.md,
    borderRadius: radii.lg,
  },
  slaAdvisoryText: { ...typography.bodySm, color: colors.onSurfaceVariant, lineHeight: 18 },
  successContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  successIconBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.statusEmeraldBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
    textAlign: 'center',
  },
  successSub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
  },
  refCard: {
    width: '100%',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.secondary,
    ...shadows.sm,
  },
  refLabel: { fontSize: 10, fontWeight: '700', color: colors.outline, letterSpacing: 0.8 },
  refCode: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.secondary,
    letterSpacing: 1,
    marginTop: 4,
  },
  nextStepsCard: {
    width: '100%',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    gap: 4,
  },
  nextStepsTitle: { ...typography.labelMd, color: colors.onSurface },
  nextStepsText: { ...typography.bodySm, color: colors.onSurfaceVariant, lineHeight: 20 },
  anotherBtn: { paddingVertical: spacing.xs },
  anotherBtnText: { ...typography.labelMd, color: colors.secondary, fontWeight: '600' },
})
