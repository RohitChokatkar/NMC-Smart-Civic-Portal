/**
 * Request Detail Screen — NMC Civic Portal
 * Full complaint inspection, interactive milestone progress stepper, visual photographic evidence,
 * chronological audit trail, field worker proof submission, and role-based action controls.
 */
import { useState } from 'react'
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  Image,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getComplaintById,
  getUpdates,
  respondResolution,
  updateComplaintStatus,
  assignComplaint,
  getUsers,
} from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import {
  getStatusConfig,
  formatComplaintId,
  formatDate,
  formatDateTime,
  formatRole,
  timeAgo,
  PRIORITY_CONFIG,
} from '../lib/helpers'
import {
  pickImageFromGallery,
  takePhotoWithCamera,
  SAMPLE_CIVIC_PHOTOS,
} from '../lib/image'
import { colors, spacing, typography, radii, shadows } from '../theme'

const WORKFLOW_STAGES = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed']

export default function RequestDetailScreen({ route, navigation }) {
  const { id } = route.params
  const { user, isCitizen, isWorker, isStaff, isAdmin } = useAuth()
  const queryClient = useQueryClient()

  const [note, setNote] = useState('')
  const [showReopen, setShowReopen] = useState(false)
  const [showWorkerModal, setShowWorkerModal] = useState(false)
  const [selectedWorkerId, setSelectedWorkerId] = useState(null)
  const [assignNote, setAssignNote] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  // Field Resolution Proof Modal State
  const [showResolveModal, setShowResolveModal] = useState(false)
  const [resolveNote, setResolveNote] = useState('')
  const [resolutionImageUrl, setResolutionImageUrl] = useState('')
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false)

  // Lightbox Preview Modal State
  const [previewImage, setPreviewImage] = useState(null) // { url, title }

  // Fetch complaint details
  const {
    data: complaint,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => getComplaintById(id),
    select: (res) => res.data?.complaint,
  })

  // Fetch timeline updates
  const { data: updates } = useQuery({
    queryKey: ['updates', id],
    queryFn: () => getUpdates(id),
    select: (res) => res.data?.updates || [],
  })

  // Fetch workers for assignment (staff / admin)
  const { data: workers } = useQuery({
    queryKey: ['users', 'field_worker'],
    queryFn: () => getUsers({ role: 'field_worker' }),
    select: (res) => res.data?.users || [],
    enabled: isStaff || isAdmin,
  })

  const refreshAll = () => {
    queryClient.invalidateQueries(['complaint', id])
    queryClient.invalidateQueries(['updates', id])
    queryClient.invalidateQueries(['complaints'])
  }

  // Citizen confirm / reopen mutation
  const resolutionMutation = useMutation({
    mutationFn: (payload) => respondResolution(id, payload),
    onSuccess: () => {
      refreshAll()
      setNote('')
      setShowReopen(false)
      Alert.alert('Response Recorded', 'Your feedback has been recorded on the civic portal.')
    },
    onError: (err) => Alert.alert('Error', err.message || 'Action could not be completed'),
  })

  // Worker & Staff status update
  const handleStatusChange = async (nextStatus, customNote, customProofImg) => {
    setActionLoading(true)
    try {
      await updateComplaintStatus(id, {
        status: nextStatus,
        note: customNote || `Status updated to ${nextStatus}`,
        resolutionImageUrl: customProofImg || undefined,
      })
      refreshAll()
      setShowResolveModal(false)
      setResolveNote('')
      setResolutionImageUrl('')
      Alert.alert('Status Updated', `Complaint moved to ${nextStatus}.`)
    } catch (err) {
      Alert.alert('Update Failed', err.message || 'Could not update status')
    } finally {
      setActionLoading(false)
    }
  }

  // Staff assign field worker
  const handleAssignWorker = async () => {
    if (!selectedWorkerId) {
      Alert.alert('Select Worker', 'Please choose a field worker to assign.')
      return
    }
    setActionLoading(true)
    try {
      // Backend requires complaint to be in 'Under Review' or 'Reopened' before assigning
      if (complaint.status === 'Submitted') {
        await updateComplaintStatus(id, {
          status: 'Under Review',
          note: 'Accepted for review prior to field dispatch',
        })
      }
      await assignComplaint(id, {
        fieldWorkerId: selectedWorkerId,
        note: assignNote.trim() || 'Assigned to field worker by municipal officer.',
      })
      refreshAll()
      setShowWorkerModal(false)
      setAssignNote('')
      Alert.alert('Worker Dispatched', 'Field worker has been assigned to this ticket.')
    } catch (err) {
      Alert.alert('Assignment Failed', err.message || 'Could not assign worker')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCaptureResolveCamera = async () => {
    setIsProcessingPhoto(true)
    const dataUrl = await takePhotoWithCamera()
    if (dataUrl) setResolutionImageUrl(dataUrl)
    setIsProcessingPhoto(false)
  }

  const handlePickResolveGallery = async () => {
    setIsProcessingPhoto(true)
    const dataUrl = await pickImageFromGallery()
    if (dataUrl) setResolutionImageUrl(dataUrl)
    setIsProcessingPhoto(false)
  }

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    )
  }

  if (!complaint) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Complaint not found</Text>
      </View>
    )
  }

  const cfg = getStatusConfig(complaint.status)
  const priorityCfg = PRIORITY_CONFIG[complaint.priority] || PRIORITY_CONFIG.Normal
  const isOwner =
    user?.id === complaint.citizen?.toString() ||
    user?.id === complaint.citizen ||
    user?._id === complaint.citizen?._id ||
    user?._id === complaint.citizen
  const canCitizenRespond = isOwner && complaint.status === 'Resolved'

  const currentStageIndex = WORKFLOW_STAGES.indexOf(complaint.status)
  const isAssignedWorker =
    isWorker &&
    (complaint.assignedFieldWorker?._id === user?._id ||
      complaint.assignedFieldWorker?.id === user?.id ||
      !complaint.assignedFieldWorker)

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={colors.secondary}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.complaintId}>{formatComplaintId(complaint._id)}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.priorityBadge, { backgroundColor: priorityCfg.bg }]}>
              <Text style={[styles.priorityBadgeText, { color: priorityCfg.color }]}>
                {priorityCfg.label}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.statusBadgeText, { color: cfg.color }]}>
                {cfg.emoji} {cfg.label}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.title}>{complaint.title}</Text>
        <Text style={styles.submittedMeta}>
          Filed on {formatDate(complaint.createdAt)} ({timeAgo(complaint.createdAt)})
        </Text>
      </View>

      {/* Visual Workflow Stepper */}
      <View style={styles.stepperCard}>
        <Text style={styles.cardHeading}>Resolution Milestones</Text>
        <View style={styles.stepperContainer}>
          {WORKFLOW_STAGES.map((stage, idx) => {
            const isCompleted = currentStageIndex >= idx
            const isCurrent = currentStageIndex === idx
            return (
              <View key={stage} style={styles.stepItem}>
                <View
                  style={[
                    styles.stepCircle,
                    isCompleted && styles.stepCircleCompleted,
                    isCurrent && styles.stepCircleCurrent,
                  ]}
                >
                  <Text
                    style={[
                      styles.stepCircleText,
                      isCompleted && styles.stepCircleTextCompleted,
                    ]}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    isCurrent && styles.stepLabelCurrent,
                  ]}
                  numberOfLines={1}
                >
                  {stage}
                </Text>
                {idx < WORKFLOW_STAGES.length - 1 && (
                  <View
                    style={[
                      styles.stepConnector,
                      currentStageIndex > idx && styles.stepConnectorActive,
                    ]}
                  />
                )}
              </View>
            )
          })}
        </View>
      </View>

      {/* ──────────────── VISUAL EVIDENCE & PHOTO DOCUMENTATION ──────────────── */}
      {(complaint.imageUrl || complaint.resolutionImageUrl) && (
        <View style={styles.evidenceCard}>
          <View style={styles.evidenceHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.evidenceTitle}>📸 Visual Evidence & Photos</Text>
              <Text style={styles.evidenceSub}>
                Photographic records lodged by resident & verified on-site by field crews.
              </Text>
            </View>
            <View style={styles.geoArchivePill}>
              <Text style={styles.geoArchivePillText}>GEO ARCHIVE</Text>
            </View>
          </View>

          <View style={styles.photoGrid}>
            {/* Citizen Original Evidence Photo */}
            {complaint.imageUrl && (
              <View style={styles.photoExhibitionBox}>
                <View style={styles.photoExhibitionTop}>
                  <Text style={styles.photoExhibitionTag}>Original Citizen Report Photo</Text>
                  <View style={styles.evidencePill}>
                    <Text style={styles.evidencePillText}>Issue Evidence</Text>
                  </View>
                </View>

                <Pressable
                  style={styles.photoViewport}
                  onPress={() =>
                    setPreviewImage({
                      url: complaint.imageUrl,
                      title: 'Original Citizen Issue Evidence Photo',
                    })
                  }
                >
                  <Image
                    source={{ uri: complaint.imageUrl }}
                    style={styles.photoImg}
                    resizeMode="cover"
                  />
                  <View style={styles.photoLocationTag}>
                    <Text style={styles.photoLocationText}>
                      📍 {complaint.landmark || 'Nagpur Civic Zone'}
                    </Text>
                  </View>
                  <View style={styles.photoZoomOverlay}>
                    <Text style={styles.photoZoomText}>🔍 Tap to Zoom</Text>
                  </View>
                </Pressable>
                <Text style={styles.photoCaption}>
                  Uploaded by resident upon registration for municipal evaluation.
                </Text>
              </View>
            )}

            {/* Field Crew Resolution Proof Photo */}
            {complaint.resolutionImageUrl && (
              <View style={[styles.photoExhibitionBox, styles.photoExhibitionBoxEmerald]}>
                <View style={styles.photoExhibitionTop}>
                  <Text style={[styles.photoExhibitionTag, { color: '#065f46' }]}>
                    Field Resolution Proof Photo
                  </Text>
                  <View style={styles.verifiedPill}>
                    <Text style={styles.verifiedPillText}>✓ Verified Fix</Text>
                  </View>
                </View>

                <Pressable
                  style={[styles.photoViewport, styles.photoViewportEmerald]}
                  onPress={() =>
                    setPreviewImage({
                      url: complaint.resolutionImageUrl,
                      title: 'Field Crew Resolution Proof Photo',
                    })
                  }
                >
                  <Image
                    source={{ uri: complaint.resolutionImageUrl }}
                    style={styles.photoImg}
                    resizeMode="cover"
                  />
                  <View style={[styles.photoLocationTag, { backgroundColor: 'rgba(6, 78, 59, 0.85)' }]}>
                    <Text style={[styles.photoLocationText, { color: '#a7f3d0' }]}>
                      ✓ Work Completed & Cleared
                    </Text>
                  </View>
                  <View style={styles.photoZoomOverlay}>
                    <Text style={styles.photoZoomText}>🔍 Tap to Zoom Proof</Text>
                  </View>
                </Pressable>
                <Text style={[styles.photoCaption, { color: '#065f46' }]}>
                  Site verified and captured on site by technician before marking Resolved.
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Details Card */}
      <View style={styles.detailCard}>
        <Text style={styles.cardHeading}>Issue Information</Text>

        <DetailRow label="Department" value={complaint.assignedDepartment?.name || 'Assigned to Municipal Desk'} />
        <DetailRow label="Category" value={complaint.category?.name || 'General Civic'} />
        <DetailRow label="Description" value={complaint.description} />
        {complaint.landmark ? <DetailRow label="Landmark Reference" value={complaint.landmark} /> : null}

        {complaint.location?.coordinates && (
          <DetailRow
            label="GPS Coordinates"
            value={`${complaint.location.coordinates[1]?.toFixed(4)}°N, ${complaint.location.coordinates[0]?.toFixed(4)}°E`}
          />
        )}
      </View>

      {/* Assigned Operations Team */}
      <View style={styles.teamCard}>
        <Text style={styles.cardHeading}>Assigned Civic Personnel</Text>
        <View style={styles.teamRow}>
          <View style={styles.teamIconBox}>
            <Text style={{ fontSize: 20 }}>👷</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.teamLabel}>Field Worker</Text>
            <Text style={styles.teamName}>
              {complaint.assignedFieldWorker?.name || 'Awaiting Field Assignment'}
            </Text>
            {complaint.assignedFieldWorker?.phone ? (
              <Text style={styles.teamPhone}>
                Contact: {complaint.assignedFieldWorker.phone}
              </Text>
            ) : null}
          </View>
          {(isStaff || isAdmin) && (
            <Pressable
              style={styles.assignSmallBtn}
              onPress={() => setShowWorkerModal(true)}
            >
              <Text style={styles.assignSmallBtnText}>
                {complaint.assignedFieldWorker ? 'Reassign' : 'Assign'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Chronological Audit Timeline */}
      <View style={styles.timelineCard}>
        <Text style={styles.cardHeading}>Activity & Audit Trail</Text>
        {(updates || []).map((update, i) => {
          const ucfg = getStatusConfig(update.status)
          const isLast = i === (updates.length - 1)
          return (
            <View key={update._id || i} style={styles.timelineRow}>
              <View style={styles.timelineTrack}>
                <View style={[styles.timelineDot, { backgroundColor: ucfg.color }]}>
                  <Text style={styles.timelineDotText}>{ucfg.emoji}</Text>
                </View>
                {!isLast && <View style={styles.timelineLine} />}
              </View>

              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineStatusTitle}>{update.status}</Text>
                  <Text style={styles.timelineTimestamp}>{timeAgo(update.createdAt)}</Text>
                </View>
                {update.author ? (
                  <Text style={styles.timelineAuthor}>
                    By {update.author.name} • {formatRole(update.author.role)}
                  </Text>
                ) : null}
                {update.note ? (
                  <View style={styles.timelineNoteBox}>
                    <Text style={styles.timelineNoteText}>{update.note}</Text>
                  </View>
                ) : null}
                {update.imageUrl ? (
                  <Pressable
                    style={styles.timelinePhotoThumb}
                    onPress={() =>
                      setPreviewImage({
                        url: update.imageUrl,
                        title: `Timeline Photo: ${update.status}`,
                      })
                    }
                  >
                    <Image source={{ uri: update.imageUrl }} style={styles.timelinePhotoImg} resizeMode="cover" />
                    <Text style={styles.timelinePhotoTag}>🔍 View Proof</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          )
        })}
        {(!updates || updates.length === 0) && (
          <Text style={styles.emptyTimelineText}>No milestone updates logged yet.</Text>
        )}
      </View>

      {/* ──────────────── ROLE-BASED ACTIONS ──────────────── */}

      {/* 1. CITIZEN RESOLUTION RESPONSE */}
      {canCitizenRespond && (
        <View style={styles.actionCard}>
          <Text style={styles.actionCardTitle}>Confirm Civic Resolution</Text>
          <Text style={styles.actionCardSub}>
            NMC crew has reported this issue as Resolved with photographic proof. Please verify if the work meets your satisfaction.
          </Text>

          <Pressable
            style={styles.confirmBtn}
            onPress={() =>
              resolutionMutation.mutate({
                action: 'confirm',
                note: 'Citizen confirmed resolution as satisfactory.',
              })
            }
            disabled={resolutionMutation.isPending}
          >
            <Text style={styles.confirmBtnText}>✓ Confirm Satisfactory Resolution & Close</Text>
          </Pressable>

          {!showReopen ? (
            <Pressable style={styles.reopenLink} onPress={() => setShowReopen(true)}>
              <Text style={styles.reopenLinkText}>⚠️ Work Not Satisfactory? Reopen Complaint</Text>
            </Pressable>
          ) : (
            <View style={styles.reopenForm}>
              <Text style={styles.reopenFormLabel}>Explain why rework is required *</Text>
              <TextInput
                style={styles.reopenInput}
                value={note}
                onChangeText={setNote}
                placeholder="Describe what is still unfinished or damaged..."
                placeholderTextColor={colors.outline}
                multiline
                numberOfLines={3}
              />
              <Pressable
                style={[styles.reopenSubmitBtn, !note.trim() && styles.btnDisabled]}
                onPress={() => {
                  if (!note.trim()) return Alert.alert('Required', 'Please explain the reason for reopening.')
                  resolutionMutation.mutate({ action: 'reopen', note: note.trim() })
                }}
                disabled={resolutionMutation.isPending || !note.trim()}
              >
                <Text style={styles.reopenSubmitBtnText}>Submit Reopen Request</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* 2. FIELD WORKER CONTROLS */}
      {isAssignedWorker && (
        <View style={styles.actionCard}>
          <Text style={styles.actionCardTitle}>Field Technician Operations</Text>
          <Text style={styles.actionCardSub}>
            Update ground progress status and submit photo completion proofs.
          </Text>

          {complaint.status === 'Assigned' && (
            <Pressable
              style={styles.inProgressBtn}
              onPress={() => handleStatusChange('In Progress', 'Field technician arrived on site and commenced repairs.')}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text style={styles.inProgressBtnText}>⚡ Begin Work (Mark In Progress)</Text>
              )}
            </Pressable>
          )}

          {complaint.status === 'In Progress' && (
            <Pressable
              style={styles.resolveBtn}
              onPress={() => {
                setResolveNote('Repair work completed. Site cleaned and reopened for public use.')
                setResolutionImageUrl('')
                setShowResolveModal(true)
              }}
              disabled={actionLoading}
            >
              <Text style={styles.resolveBtnText}>📸 Mark Resolved with Proof Photo</Text>
            </Pressable>
          )}

          {complaint.status === 'Resolved' && (
            <View style={styles.awaitingBox}>
              <Text style={styles.awaitingText}>
                ⏳ Awaiting citizen resident inspection & confirmation.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* 3. STAFF / ADMIN CONTROLS */}
      {(isStaff || isAdmin) && (
        <View style={styles.actionCard}>
          <Text style={styles.actionCardTitle}>Department Desk Actions</Text>
          <Text style={styles.actionCardSub}>
            Triage, dispatch field repair crews, or verify resolution proof.
          </Text>

          <View style={styles.staffActionGrid}>
            <Pressable
              style={styles.staffActionBtn}
              onPress={() => setShowWorkerModal(true)}
            >
              <Text style={styles.staffActionBtnText}>👷 Dispatch Field Worker</Text>
            </Pressable>

            {complaint.status === 'Submitted' && (
              <Pressable
                style={[styles.staffActionBtn, { backgroundColor: colors.surfaceContainer }]}
                onPress={() => handleStatusChange('Under Review', 'Verified by department triage desk.')}
              >
                <Text style={[styles.staffActionBtnText, { color: colors.onSurface }]}>
                  🔍 Accept for Review
                </Text>
              </Pressable>
            )}

            {complaint.status === 'In Progress' && (
              <Pressable
                style={[styles.staffActionBtn, { backgroundColor: '#059669' }]}
                onPress={() => {
                  setResolveNote('Municipal supervisor verified resolution on site.')
                  setResolutionImageUrl('')
                  setShowResolveModal(true)
                }}
              >
                <Text style={styles.staffActionBtnText}>
                  📸 Verify & Resolve with Photo
                </Text>
              </Pressable>
            )}

            {complaint.status !== 'Rejected' && complaint.status !== 'Closed' && (
              <Pressable
                style={[styles.staffActionBtn, { backgroundColor: colors.statusDangerBg }]}
                onPress={() => {
                  Alert.alert(
                    'Reject Complaint',
                    'Are you sure you want to mark this complaint as Rejected?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Reject',
                        style: 'destructive',
                        onPress: () => handleStatusChange('Rejected', 'Rejected: Outside municipal jurisdiction or duplicate.'),
                      },
                    ]
                  )
                }}
              >
                <Text style={[styles.staffActionBtnText, { color: colors.statusDanger }]}>
                  ⛔ Reject Ticket
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      )}

      {/* ──────────────── MODAL: WORKER ASSIGNMENT ──────────────── */}
      <Modal visible={showWorkerModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Dispatch Field Worker</Text>
            <Text style={styles.modalSub}>Select an active field worker for this repair order:</Text>

            <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
              {(workers || []).map((w) => {
                const isSelected = selectedWorkerId === w._id || selectedWorkerId === w.id
                return (
                  <Pressable
                    key={w._id || w.id}
                    style={[styles.workerOption, isSelected && styles.workerOptionSelected]}
                    onPress={() => setSelectedWorkerId(w._id || w.id)}
                  >
                    <Text style={{ fontSize: 20 }}>👷</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.workerOptionName}>{w.name}</Text>
                      <Text style={styles.workerOptionPhone}>{w.phone || w.zone || 'Field Unit'}</Text>
                    </View>
                    {isSelected && <Text style={{ color: colors.secondary, fontWeight: '700' }}>✓</Text>}
                  </Pressable>
                )
              })}
            </ScrollView>

            <TextInput
              style={styles.modalNoteInput}
              value={assignNote}
              onChangeText={setAssignNote}
              placeholder="Specific work instructions or priority notes..."
              placeholderTextColor={colors.outline}
            />

            <View style={styles.modalBtnRow}>
              <Pressable
                style={styles.modalCancelBtn}
                onPress={() => setShowWorkerModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalConfirmBtn, !selectedWorkerId && styles.btnDisabled]}
                onPress={handleAssignWorker}
                disabled={!selectedWorkerId || actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text style={styles.modalConfirmText}>Dispatch</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ──────────────── MODAL: RESOLUTION WITH PROOF PHOTO ──────────────── */}
      <Modal visible={showResolveModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { maxHeight: '90%' }]}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Confirm Resolution & Proof</Text>
                <Text style={styles.modalSub}>{formatComplaintId(complaint._id)}</Text>
              </View>
              <Pressable onPress={() => setShowResolveModal(false)} style={{ padding: 4 }}>
                <Text style={{ fontSize: 18, color: colors.onSurfaceVariant }}>✕</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <View>
                <Text style={styles.inputLabel}>Resolution Notes / Summary of Work *</Text>
                <TextInput
                  style={[styles.modalNoteInput, { height: 75 }]}
                  value={resolveNote}
                  onChangeText={setResolveNote}
                  placeholder="Describe repair actions taken on site..."
                  placeholderTextColor={colors.outline}
                  multiline
                />
              </View>

              {/* Resolution Photo Attachment */}
              <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <Text style={styles.inputLabel}>Resolution Proof Photo (Completion Evidence)</Text>
                  {resolutionImageUrl ? (
                    <Pressable onPress={() => setResolutionImageUrl('')}>
                      <Text style={{ fontSize: 11, color: colors.error, fontWeight: '700' }}>Remove</Text>
                    </Pressable>
                  ) : null}
                </View>

                {resolutionImageUrl ? (
                  <View style={styles.resolvePhotoPreviewBox}>
                    <Image source={{ uri: resolutionImageUrl }} style={styles.resolvePhotoPreviewImg} resizeMode="cover" />
                    <View style={styles.resolvePhotoSuccessBar}>
                      <Text style={styles.resolvePhotoSuccessText}>✓ Resolution proof photo attached</Text>
                      <Pressable onPress={handlePickResolveGallery}>
                        <Text style={styles.resolvePhotoChangeText}>Change</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.resolvePhotoPickerBox}>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable style={styles.photoPickerBtn} onPress={handleCaptureResolveCamera} disabled={isProcessingPhoto}>
                        <Text style={{ fontSize: 16 }}>📷</Text>
                        <Text style={styles.photoPickerBtnText}>Take Camera Photo</Text>
                      </Pressable>
                      <Pressable style={styles.photoPickerBtn} onPress={handlePickResolveGallery} disabled={isProcessingPhoto}>
                        <Text style={{ fontSize: 16 }}>🖼️</Text>
                        <Text style={styles.photoPickerBtnText}>Select from Gallery</Text>
                      </Pressable>
                    </View>

                    {/* Quick Sample Proofs */}
                    <View style={{ marginTop: 6, gap: 4 }}>
                      <Text style={styles.quickSampleLabel}>Quick Sample Proofs:</Text>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <Pressable
                          style={styles.sampleProofChip}
                          onPress={() => setResolutionImageUrl(SAMPLE_CIVIC_PHOTOS.resolution_fixed)}
                        >
                          <Text style={styles.sampleProofChipText}>✅ Repaired</Text>
                        </Pressable>
                        <Pressable
                          style={styles.sampleProofChip}
                          onPress={() => setResolutionImageUrl(SAMPLE_CIVIC_PHOTOS.resolution_clean)}
                        >
                          <Text style={styles.sampleProofChipText}>🧹 Cleaned</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalBtnRow}>
              <Pressable
                style={styles.modalCancelBtn}
                onPress={() => setShowResolveModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.modalConfirmBtn, { backgroundColor: '#059669' }, actionLoading && styles.btnDisabled]}
                onPress={() => handleStatusChange('Resolved', resolveNote.trim(), resolutionImageUrl)}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.modalConfirmText}>Confirm & Mark Resolved</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ──────────────── MODAL: FULL LIGHTBOX PREVIEW ──────────────── */}
      <Modal visible={!!previewImage} transparent animationType="fade">
        <View style={styles.lightboxOverlay}>
          <View style={styles.lightboxContainer}>
            <View style={styles.lightboxHeader}>
              <Text style={styles.lightboxTitle}>{previewImage?.title || 'Photo Evidence'}</Text>
              <Pressable onPress={() => setPreviewImage(null)} style={styles.lightboxCloseBtn}>
                <Text style={{ fontSize: 18, color: '#ffffff', fontWeight: 'bold' }}>✕</Text>
              </Pressable>
            </View>
            <View style={styles.lightboxImageWrap}>
              {previewImage?.url ? (
                <Image source={{ uri: previewImage.url }} style={styles.lightboxImage} resizeMode="contain" />
              ) : null}
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  )
}

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailKey}>{label}</Text>
      <Text style={styles.detailVal}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  errorText: { ...typography.bodyMd, color: colors.error },

  headerCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  complaintId: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.outline,
    letterSpacing: 0.8,
  },
  badgeRow: { flexDirection: 'row', gap: 6 },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  priorityBadgeText: { fontSize: 10, fontWeight: '700' },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  title: {
    ...typography.headlineMd,
    color: colors.onSurface,
    lineHeight: 24,
  },
  submittedMeta: {
    fontSize: 11,
    color: colors.outline,
  },

  stepperCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  cardHeading: {
    ...typography.headlineSm,
    color: colors.onSurface,
    marginBottom: 4,
  },
  stepperContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  stepCircleCompleted: {
    backgroundColor: colors.statusEmerald,
  },
  stepCircleCurrent: {
    backgroundColor: colors.secondary,
    transform: [{ scale: 1.15 }],
  },
  stepCircleText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
  },
  stepCircleTextCompleted: { color: '#ffffff' },
  stepLabel: {
    fontSize: 9,
    color: colors.outline,
    marginTop: 6,
    textAlign: 'center',
  },
  stepLabelCurrent: {
    color: colors.secondary,
    fontWeight: '700',
  },
  stepConnector: {
    position: 'absolute',
    top: 11,
    left: '50%',
    width: '100%',
    height: 2,
    backgroundColor: colors.surfaceContainer,
    zIndex: 1,
  },
  stepConnectorActive: {
    backgroundColor: colors.statusEmerald,
  },

  /* Visual Photographic Evidence Styles */
  evidenceCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  evidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  evidenceTitle: { ...typography.headlineSm, color: colors.onSurface },
  evidenceSub: { fontSize: 11, color: colors.outline, marginTop: 2 },
  geoArchivePill: {
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  geoArchivePillText: { fontSize: 9, fontWeight: '700', color: colors.outline, letterSpacing: 0.6 },
  photoGrid: { gap: spacing.md },
  photoExhibitionBox: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.lg,
    padding: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.outlineVariant,
    gap: 8,
  },
  photoExhibitionBoxEmerald: {
    backgroundColor: '#ecfdf5',
    borderColor: '#6ee7b7',
  },
  photoExhibitionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  photoExhibitionTag: { fontSize: 11, fontWeight: '700', color: colors.onSurface },
  evidencePill: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  evidencePillText: { fontSize: 10, fontWeight: '700', color: '#92400e' },
  verifiedPill: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  verifiedPillText: { fontSize: 10, fontWeight: '700', color: '#065f46' },
  photoViewport: {
    width: '100%',
    height: 180,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0f172a',
  },
  photoViewportEmerald: {
    borderColor: '#34d399',
  },
  photoImg: { width: '100%', height: '100%' },
  photoLocationTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.md,
  },
  photoLocationText: { fontSize: 10, color: '#ffffff', fontWeight: '600' },
  photoZoomOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.md,
  },
  photoZoomText: { fontSize: 10, color: '#ffffff', fontWeight: '700' },
  photoCaption: { fontSize: 11, color: colors.onSurfaceVariant, fontStyle: 'italic' },

  detailCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  detailRow: { gap: 2, paddingVertical: 2 },
  detailKey: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.outline,
    letterSpacing: 0.8,
  },
  detailVal: {
    ...typography.bodyMd,
    color: colors.onSurface,
  },

  teamCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: 4,
  },
  teamIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamLabel: { fontSize: 10, color: colors.outline, fontWeight: '700' },
  teamName: { ...typography.labelMd, color: colors.onSurface },
  teamPhone: { fontSize: 11, color: colors.onSurfaceVariant },
  assignSmallBtn: {
    backgroundColor: colors.secondaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  assignSmallBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.onSecondaryFixed,
  },

  timelineCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  timelineRow: { flexDirection: 'row', gap: spacing.sm },
  timelineTrack: { alignItems: 'center', width: 28 },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotText: { fontSize: 12 },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.outlineVariant,
    marginVertical: 4,
  },
  timelineContent: { flex: 1, paddingBottom: spacing.md, gap: 2 },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineStatusTitle: { ...typography.labelMd, color: colors.onSurface },
  timelineTimestamp: { fontSize: 11, color: colors.outline },
  timelineAuthor: { fontSize: 11, color: colors.onSurfaceVariant },
  timelineNoteBox: {
    backgroundColor: colors.surfaceContainerLow,
    padding: spacing.sm,
    borderRadius: radii.md,
    marginTop: 4,
  },
  timelineNoteText: { ...typography.bodySm, color: colors.onSurface },
  timelinePhotoThumb: {
    marginTop: 6,
    width: 140,
    height: 90,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  timelinePhotoImg: { width: '100%', height: '100%' },
  timelinePhotoTag: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  emptyTimelineText: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },

  actionCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    ...shadows.md,
  },
  actionCardTitle: { ...typography.headlineSm, color: colors.onSurface },
  actionCardSub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
  confirmBtn: {
    height: 48,
    backgroundColor: colors.statusEmerald,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  confirmBtnText: { ...typography.labelLg, color: '#ffffff', fontWeight: '700' },
  reopenLink: { alignItems: 'center', paddingVertical: spacing.xs },
  reopenLinkText: { ...typography.labelSm, color: colors.statusAmber, fontWeight: '700' },
  reopenForm: { gap: spacing.xs, marginTop: spacing.xs },
  reopenFormLabel: { ...typography.labelSm, color: colors.onSurface },
  reopenInput: {
    minHeight: 70,
    padding: spacing.sm,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...typography.bodySm,
    color: colors.onSurface,
    textAlignVertical: 'top',
  },
  reopenSubmitBtn: {
    height: 44,
    backgroundColor: colors.statusAmber,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reopenSubmitBtnText: { ...typography.labelMd, color: '#ffffff', fontWeight: '700' },
  btnDisabled: { opacity: 0.5 },

  inProgressBtn: {
    height: 48,
    backgroundColor: colors.statusPurple,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  inProgressBtnText: { ...typography.labelLg, color: '#ffffff', fontWeight: '700' },
  resolveBtn: {
    height: 48,
    backgroundColor: colors.statusEmerald,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  resolveBtnText: { ...typography.labelLg, color: '#ffffff', fontWeight: '700' },
  awaitingBox: {
    backgroundColor: colors.surfaceContainerLow,
    padding: spacing.md,
    borderRadius: radii.lg,
  },
  awaitingText: { ...typography.bodySm, color: colors.onSurfaceVariant, textAlign: 'center' },

  staffActionGrid: { gap: spacing.xs, marginTop: spacing.xs },
  staffActionBtn: {
    height: 44,
    backgroundColor: colors.secondary,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  staffActionBtnText: { ...typography.labelMd, color: colors.onSecondary, fontWeight: '700' },

  /* Modals */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
    paddingBottom: 8,
  },
  modalTitle: { ...typography.headlineSm, color: colors.onSurface },
  modalSub: { ...typography.bodySm, color: colors.onSurfaceVariant },
  inputLabel: { fontSize: 11, fontWeight: '700', color: colors.onSurface, marginBottom: 4 },
  modalNoteInput: {
    minHeight: 44,
    padding: spacing.sm,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...typography.bodySm,
    color: colors.onSurface,
    textAlignVertical: 'top',
  },
  workerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.xs,
  },
  workerOptionSelected: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondaryFixed,
  },
  workerOptionName: { ...typography.labelMd, color: colors.onSurface },
  workerOptionPhone: { fontSize: 11, color: colors.onSurfaceVariant },
  modalBtnRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { ...typography.labelMd, color: colors.onSurfaceVariant },
  modalConfirmBtn: {
    flex: 2,
    height: 44,
    borderRadius: radii.lg,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: { ...typography.labelMd, color: colors.onSecondary, fontWeight: '700' },

  /* Resolution Photo Modal Elements */
  resolvePhotoPreviewBox: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#34d399',
    backgroundColor: colors.surfaceContainerLow,
  },
  resolvePhotoPreviewImg: { width: '100%', height: 150 },
  resolvePhotoSuccessBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    padding: 8,
  },
  resolvePhotoSuccessText: { fontSize: 11, fontWeight: '700', color: '#065f46' },
  resolvePhotoChangeText: { fontSize: 11, color: colors.secondary, fontWeight: '700', textDecorationLine: 'underline' },
  resolvePhotoPickerBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.md,
    backgroundColor: colors.surfaceContainerLow,
    gap: 8,
  },
  photoPickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  photoPickerBtnText: { fontSize: 11, fontWeight: '700', color: colors.onSurface },
  quickSampleLabel: { fontSize: 10, fontWeight: '700', color: colors.outline, textTransform: 'uppercase' },
  sampleProofChip: {
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  sampleProofChipText: { fontSize: 11, color: colors.onSurface, fontWeight: '600' },

  /* Lightbox */
  lightboxOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  lightboxContainer: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: '#0f172a',
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  lightboxHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  lightboxTitle: { color: '#ffffff', fontWeight: '700', fontSize: 14, flex: 1 },
  lightboxCloseBtn: { padding: 4 },
  lightboxImageWrap: {
    width: '100%',
    height: 380,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxImage: { width: '100%', height: '100%' },
})
