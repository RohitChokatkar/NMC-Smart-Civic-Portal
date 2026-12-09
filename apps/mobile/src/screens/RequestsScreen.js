/**
 * Requests Screen — Browse and search complaints
 * Supports Active, Resolved, and All filters with live text search and photographic previews.
 */
import { useState, useCallback } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { getComplaints } from '../api/endpoints'
import {
  getStatusConfig,
  formatComplaintId,
  ACTIVE_STATUSES,
  COMPLETED_STATUSES,
  timeAgo,
  PRIORITY_CONFIG,
} from '../lib/helpers'
import { colors, spacing, typography, radii, shadows } from '../theme'

export default function RequestsScreen({ navigation }) {
  const [tab, setTab] = useState('active') // 'active' | 'completed' | 'all'
  const [search, setSearch] = useState('')

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const complaints = data || []
  const activeCount = complaints.filter((c) => ACTIVE_STATUSES.includes(c.status)).length
  const completedCount = complaints.filter((c) => COMPLETED_STATUSES.includes(c.status)).length

  const filtered = complaints
    .filter((c) => {
      if (tab === 'active') return ACTIVE_STATUSES.includes(c.status)
      if (tab === 'completed') return COMPLETED_STATUSES.includes(c.status)
      return true
    })
    .filter((c) => {
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        c.title?.toLowerCase().includes(q) ||
        formatComplaintId(c._id).toLowerCase().includes(q) ||
        c.category?.name?.toLowerCase().includes(q) ||
        c.assignedDepartment?.name?.toLowerCase().includes(q) ||
        c.landmark?.toLowerCase().includes(q)
      )
    })

  const renderItem = useCallback(
    ({ item }) => {
      const cfg = getStatusConfig(item.status)
      const priorityCfg = PRIORITY_CONFIG[item.priority] || PRIORITY_CONFIG.Normal
      return (
        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate('RequestDetail', { id: item._id })}
        >
          <View style={styles.cardRow}>
            <View style={{ flex: 1, marginRight: spacing.xs }}>
              <View style={styles.idMetaRow}>
                <Text style={styles.cardId}>{formatComplaintId(item._id)}</Text>
                {item.priority === 'Urgent' && (
                  <View style={[styles.priorityPill, { backgroundColor: priorityCfg.bg }]}>
                    <Text style={[styles.priorityPillText, { color: priorityCfg.color }]}>
                      🔴 Urgent
                    </Text>
                  </View>
                )}
              </View>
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

          {/* Exhibition Photo Thumbnail if available */}
          {item.imageUrl ? (
            <View style={styles.thumbWrapper}>
              <Image source={{ uri: item.imageUrl }} style={styles.thumbImg} resizeMode="cover" />
              <View style={styles.thumbEvidenceTag}>
                <Text style={styles.thumbEvidenceText}>📷 Evidence</Text>
              </View>
              {item.resolutionImageUrl ? (
                <View style={styles.thumbProofTag}>
                  <Text style={styles.thumbProofText}>✓ Proof</Text>
                </View>
              ) : null}
            </View>
          ) : null}

          {item.assignedDepartment?.name ? (
            <Text style={styles.cardDept}>🏛️ {item.assignedDepartment.name}</Text>
          ) : null}

          {cfg.progress !== null && (
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${cfg.progress}%`, backgroundColor: cfg.color },
                ]}
              />
            </View>
          )}

          <View style={styles.cardFooter}>
            <Text style={styles.cardTime}>Updated {timeAgo(item.updatedAt || item.createdAt)}</Text>
            <Text style={styles.viewLink}>View Details →</Text>
          </View>
        </Pressable>
      )
    },
    [navigation]
  )

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <Text style={styles.heading}>Civic Complaints</Text>
        <Text style={styles.subHeading}>
          Track status updates, photo evidence, and resolution proofs
        </Text>

        {/* Tab Switcher */}
        <View style={styles.tabs}>
          <Pressable
            style={[styles.tab, tab === 'active' && styles.tabActive]}
            onPress={() => setTab('active')}
          >
            <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>
              Active ({activeCount})
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, tab === 'completed' && styles.tabActive]}
            onPress={() => setTab('completed')}
          >
            <Text style={[styles.tabText, tab === 'completed' && styles.tabTextActive]}>
              Completed ({completedCount})
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tab, tab === 'all' && styles.tabActive]}
            onPress={() => setTab('all')}
          >
            <Text style={[styles.tabText, tab === 'all' && styles.tabTextActive]}>
              All ({complaints.length})
            </Text>
          </Pressable>
        </View>

        {/* Search Input */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search by ID, keyword, or landmark..."
            placeholderTextColor={colors.outline}
            clearButtonMode="while-editing"
          />
          {search ? (
            <Pressable onPress={() => setSearch('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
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
              <Text style={styles.emptyEmoji}>🔎</Text>
              <Text style={styles.emptyTitle}>No Complaints Found</Text>
              <Text style={styles.emptySub}>
                {search
                  ? `No matches for "${search}". Try searching by department or complaint code.`
                  : tab === 'active'
                  ? 'You currently have no open complaints.'
                  : 'No completed complaints to display.'}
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
  headerSection: {
    padding: spacing.margin,
    paddingTop: 16,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  heading: { ...typography.headlineLgMobile, color: colors.onSurface },
  subHeading: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: -4,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    padding: 3,
    gap: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: colors.surfaceContainerLowest,
    ...shadows.sm,
  },
  tabText: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
  },
  tabTextActive: {
    color: colors.secondary,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  searchIcon: { fontSize: 16 },
  searchInput: {
    flex: 1,
    height: 42,
    ...typography.bodySm,
    color: colors.onSurface,
  },
  clearBtn: {
    fontSize: 14,
    color: colors.outline,
    paddingHorizontal: 4,
  },
  list: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  idMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardId: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.outline,
    letterSpacing: 0.8,
  },
  priorityPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.full,
  },
  priorityPillText: { fontSize: 9, fontWeight: '700' },
  cardTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  badgeText: { ...typography.labelSm, fontSize: 11 },

  /* Photographic Thumbnail */
  thumbWrapper: {
    width: '100%',
    height: 140,
    borderRadius: radii.lg,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  thumbImg: { width: '100%', height: '100%' },
  thumbEvidenceTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  thumbEvidenceText: { fontSize: 9, color: '#ffffff', fontWeight: '700' },
  thumbProofTag: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(6, 78, 59, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: radii.sm,
  },
  thumbProofText: { fontSize: 9, color: '#a7f3d0', fontWeight: '700' },

  cardDept: { ...typography.bodySm, color: colors.onSurfaceVariant },
  progressTrack: {
    height: 6,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: radii.full },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 2,
  },
  cardTime: { fontSize: 11, color: colors.outline },
  viewLink: { ...typography.labelMd, color: colors.secondary, fontWeight: '700' },
  empty: {
    alignItems: 'center',
    marginTop: 50,
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  emptyEmoji: { fontSize: 36, marginBottom: 4 },
  emptyTitle: { ...typography.headlineSm, color: colors.onSurface },
  emptySub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
  },
})
