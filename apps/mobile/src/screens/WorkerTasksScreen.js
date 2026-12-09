/**
 * Worker Tasks Screen — Field Operations Dashboard
 * Displays assigned work orders for the logged-in field worker with direct status transitions.
 */
import { useState, useCallback } from 'react'
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getComplaints, updateComplaintStatus } from '../api/endpoints'
import { useAuth } from '../context/AuthContext'
import {
  getStatusConfig,
  formatComplaintId,
  timeAgo,
} from '../lib/helpers'
import { colors, spacing, typography, radii, shadows } from '../theme'

export default function WorkerTasksScreen({ navigation }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('active') // 'active' | 'in_progress' | 'resolved'

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  // Filter complaints assigned to this worker
  const allAssigned = (data || []).filter(
    (c) =>
      c.assignedFieldWorker?._id === user?._id ||
      c.assignedFieldWorker?.id === user?.id ||
      c.assignedFieldWorker?.name === user?.name ||
      !c.assignedFieldWorker // Fallback if general queue
  )

  const inProgressList = allAssigned.filter((c) => c.status === 'In Progress')
  const assignedList = allAssigned.filter((c) => c.status === 'Assigned')
  const resolvedList = allAssigned.filter((c) => c.status === 'Resolved' || c.status === 'Closed')

  const displayedList =
    filter === 'in_progress'
      ? inProgressList
      : filter === 'resolved'
      ? resolvedList
      : allAssigned.filter((c) => c.status === 'Assigned' || c.status === 'In Progress')

  const statusMutation = useMutation({
    mutationFn: ({ id, status, note }) => updateComplaintStatus(id, { status, note }),
    onSuccess: () => {
      queryClient.invalidateQueries(['complaints'])
      Alert.alert('Status Updated', 'Field work status has been recorded.')
    },
    onError: (err) => Alert.alert('Action Failed', err.message || 'Could not update status'),
  })

  const renderTask = useCallback(
    ({ item }) => {
      const cfg = getStatusConfig(item.status)
      return (
        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate('RequestDetail', { id: item._id })}
        >
          <View style={styles.cardHeader}>
            <View style={{ flex: 1, marginRight: spacing.xs }}>
              <Text style={styles.cardId}>{formatComplaintId(item._id)}</Text>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.title}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.badgeText, { color: cfg.color }]}>
                {cfg.emoji} {cfg.label}
              </Text>
            </View>
          </View>

          {/* Issue Photo Evidence if present */}
          {item.imageUrl ? (
            <View style={styles.thumbWrapper}>
              <Image source={{ uri: item.imageUrl }} style={styles.thumbImg} resizeMode="cover" />
              <View style={styles.thumbTag}>
                <Text style={styles.thumbTagText}>📷 Issue Photo</Text>
              </View>
            </View>
          ) : null}

          {item.landmark ? (
            <Text style={styles.landmarkText}>📍 Landmark: {item.landmark}</Text>
          ) : null}

          {item.location?.coordinates ? (
            <Text style={styles.coordsText}>
              🌐 GPS: {item.location.coordinates[1]?.toFixed(4)}°N, {item.location.coordinates[0]?.toFixed(4)}°E
            </Text>
          ) : null}

          <View style={styles.cardFooter}>
            <Text style={styles.timeText}>Updated {timeAgo(item.updatedAt || item.createdAt)}</Text>

            {/* Quick Action Buttons */}
            {item.status === 'Assigned' && (
              <Pressable
                style={styles.actionBtnProgress}
                onPress={() =>
                  statusMutation.mutate({
                    id: item._id,
                    status: 'In Progress',
                    note: 'Field crew arrived on-site and initiated work.',
                  })
                }
              >
                <Text style={styles.actionBtnText}>⚡ Start Work</Text>
              </Pressable>
            )}

            {item.status === 'In Progress' && (
              <Pressable
                style={styles.actionBtnResolve}
                onPress={() => navigation.navigate('RequestDetail', { id: item._id })}
              >
                <Text style={styles.actionBtnText}>📸 Complete & Attach Proof</Text>
              </Pressable>
            )}
          </View>
        </Pressable>
      )
    },
    [navigation, statusMutation]
  )

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.workerTitle}>Field Operations Portal</Text>
        <Text style={styles.workerSub}>
          {user?.name} • {user?.department?.name || 'Roads & Sanitation Unit'}
        </Text>

        {/* Stats Strip */}
        <View style={styles.statsStrip}>
          <Pressable
            style={[styles.statBox, filter === 'active' && styles.statBoxActive]}
            onPress={() => setFilter('active')}
          >
            <Text style={styles.statNum}>{assignedList.length + inProgressList.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </Pressable>
          <Pressable
            style={[styles.statBox, filter === 'in_progress' && styles.statBoxActive]}
            onPress={() => setFilter('in_progress')}
          >
            <Text style={[styles.statNum, { color: colors.statusPurple }]}>
              {inProgressList.length}
            </Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </Pressable>
          <Pressable
            style={[styles.statBox, filter === 'resolved' && styles.statBoxActive]}
            onPress={() => setFilter('resolved')}
          >
            <Text style={[styles.statNum, { color: colors.statusEmerald }]}>
              {resolvedList.length}
            </Text>
            <Text style={styles.statLabel}>Resolved</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={displayedList}
        keyExtractor={(item) => item._id}
        renderItem={renderTask}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.secondary}
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator
              size="large"
              color={colors.secondary}
              style={{ marginTop: 40 }}
            />
          ) : (
            <View style={styles.empty}>
              <Text style={{ fontSize: 36 }}>🛠️</Text>
              <Text style={styles.emptyTitle}>No Tasks In This Queue</Text>
              <Text style={styles.emptySub}>
                All assigned work orders are clear. Pull to refresh for new dispatch alerts.
              </Text>
            </View>
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  header: {
    padding: spacing.margin,
    paddingTop: 16,
    gap: spacing.xs,
    backgroundColor: colors.surface,
  },
  workerTitle: { ...typography.headlineLgMobile, color: colors.onSurface },
  workerSub: { ...typography.bodySm, color: colors.secondary, fontWeight: '600' },
  statsStrip: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  statBox: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  statBoxActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondaryFixed,
  },
  statNum: { fontSize: 18, fontWeight: '700', color: colors.secondary },
  statLabel: { fontSize: 11, color: colors.onSurfaceVariant, marginTop: 2 },
  list: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardId: { fontSize: 11, fontWeight: '700', color: colors.outline, letterSpacing: 0.8 },
  cardTitle: { ...typography.headlineSm, color: colors.onSurface, marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  landmarkText: { fontSize: 12, color: colors.onSurfaceVariant, marginTop: 2 },
  coordsText: { fontSize: 11, color: colors.outline },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  thumbWrapper: {
    width: '100%',
    height: 130,
    borderRadius: radii.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0f172a',
    marginVertical: 4,
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  thumbTagText: { fontSize: 9, color: '#ffffff', fontWeight: '700' },
  timeText: { fontSize: 11, color: colors.outline },
  actionBtnProgress: {
    backgroundColor: colors.statusPurple,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  actionBtnResolve: {
    backgroundColor: colors.statusEmerald,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  actionBtnText: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  empty: {
    alignItems: 'center',
    marginTop: 50,
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: { ...typography.headlineSm, color: colors.onSurface },
  emptySub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
  },
})
