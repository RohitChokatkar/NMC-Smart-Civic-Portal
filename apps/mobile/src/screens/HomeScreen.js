/**
 * Home Screen — Citizen Civic Dashboard
 * Comprehensive view of active complaints, municipal shortcuts, stats, and emergency helplines.
 */
import { useCallback } from 'react'
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Image,
} from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../context/AuthContext'
import { getComplaints } from '../api/endpoints'
import {
  getStatusConfig,
  formatComplaintId,
  ACTIVE_STATUSES,
  COMPLETED_STATUSES,
  timeAgo,
} from '../lib/helpers'
import { colors, spacing, typography, radii, shadows } from '../theme'

const QUICK_CATEGORIES = [
  { id: 'cat_pothole', label: 'Pothole', icon: '🛣️' },
  { id: 'cat_garbage', label: 'Garbage Dump', icon: '🗑️' },
  { id: 'cat_water',   label: 'Water Leak', icon: '💧' },
  { id: 'cat_light',   label: 'Streetlight', icon: '💡' },
  { id: 'cat_drain',   label: 'Drain Block', icon: '🚰' },
]

export default function HomeScreen({ navigation }) {
  const { user } = useAuth()

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  const complaints = data || []
  const activeComplaints = complaints.filter((c) => ACTIVE_STATUSES.includes(c.status))
  const resolvedCount = complaints.filter((c) => COMPLETED_STATUSES.includes(c.status)).length

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'C'

  const renderComplaint = useCallback(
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

          {item.imageUrl ? (
            <View style={styles.thumbWrapper}>
              <Image source={{ uri: item.imageUrl }} style={styles.thumbImg} resizeMode="cover" />
              <View style={styles.thumbTag}>
                <Text style={styles.thumbTagText}>📷 Evidence</Text>
              </View>
            </View>
          ) : null}

          {item.assignedDepartment?.name ? (
            <View style={styles.deptRow}>
              <Text style={styles.cardDept}>🏛️ {item.assignedDepartment.name}</Text>
            </View>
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
            <Text style={styles.cardAction}>Track →</Text>
          </View>
        </Pressable>
      )
    },
    [navigation]
  )

  return (
    <View style={styles.container}>
      <FlatList
        data={activeComplaints}
        keyExtractor={(item) => item._id}
        renderItem={renderComplaint}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.secondary}
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {/* Top User Bar */}
            <View style={styles.topBar}>
              <View style={{ flex: 1 }}>
                <Text style={styles.greeting}>
                  {greeting()}, {user?.name?.split(' ')[0] || 'Resident'}
                </Text>
                <Text style={styles.subCity}>Nagpur Municipal Corporation • Ward Portal</Text>
              </View>
              <Pressable
                style={styles.avatarButton}
                onPress={() => navigation.navigate('ProfileTab')}
              >
                <Text style={styles.avatarText}>{userInitial}</Text>
              </Pressable>
            </View>

            {/* Helpline Banner */}
            <View style={styles.helplineBanner}>
              <Text style={styles.helplineIcon}>📞</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.helplineTitle}>NMC 24/7 Citizen Control Room</Text>
                <Text style={styles.helplineSub}>Toll-Free: 1800-233-3764 | Emergency: 112</Text>
              </View>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{activeComplaints.length}</Text>
                <Text style={styles.statLabel}>Active Issues</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: colors.statusEmerald }]}>{resolvedCount}</Text>
                <Text style={styles.statLabel}>Resolved</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: colors.statusPurple }]}>24-48h</Text>
                <Text style={styles.statLabel}>Avg SLA</Text>
              </View>
            </View>

            {/* Report CTA Banner */}
            <Pressable
              style={styles.reportCta}
              onPress={() => navigation.navigate('ReportTab')}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.reportCtaTitle}>Report a Civic Issue</Text>
                <Text style={styles.reportCtaSub}>
                  Pothole, garbage dump, water leak, or broken streetlight? Pin GPS and alert crews.
                </Text>
              </View>
              <View style={styles.reportCtaIcon}>
                <Text style={{ fontSize: 24 }}>📢</Text>
              </View>
            </Pressable>

            {/* Category Quick Chips */}
            <View style={styles.quickSection}>
              <Text style={styles.sectionHeading}>Common Categories</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScroll}
              >
                {QUICK_CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat.id}
                    style={styles.quickChip}
                    onPress={() => navigation.navigate('ReportTab', { preselectedCategory: cat.id })}
                  >
                    <Text style={styles.chipEmoji}>{cat.icon}</Text>
                    <Text style={styles.chipText}>{cat.label}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Active Requests Header */}
            <View style={styles.activeHeader}>
              <Text style={styles.sectionHeading}>Your Active Complaints</Text>
              <Pressable onPress={() => navigation.navigate('RequestsTab')}>
                <Text style={styles.viewAllText}>View All ({complaints.length})</Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator
              size="large"
              color={colors.secondary}
              style={{ marginTop: 40 }}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>✨</Text>
              <Text style={styles.emptyTitle}>No Active Complaints</Text>
              <Text style={styles.emptySub}>
                You currently don't have any open issues filed with the municipal corporation.
              </Text>
              <Pressable
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('ReportTab')}
              >
                <Text style={styles.emptyBtnText}>+ File a Civic Complaint</Text>
              </Pressable>
            </View>
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  list: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  headerBlock: { gap: spacing.md, marginBottom: spacing.xs },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
  },
  greeting: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  subCity: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  avatarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  avatarText: {
    ...typography.labelLg,
    color: colors.onPrimary,
    fontWeight: '700',
  },
  helplineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceContainerLowest,
    padding: spacing.md,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  helplineIcon: { fontSize: 24 },
  helplineTitle: {
    ...typography.labelMd,
    color: colors.onSurface,
  },
  helplineSub: {
    ...typography.bodySm,
    color: colors.secondary,
    fontWeight: '600',
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.secondary,
  },
  statLabel: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  reportCta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.md,
  },
  reportCtaTitle: {
    ...typography.headlineSm,
    color: colors.onPrimary,
    fontWeight: '700',
  },
  reportCtaSub: {
    ...typography.bodySm,
    color: '#cbd5e1',
    marginTop: 4,
  },
  reportCtaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickSection: { gap: spacing.xs },
  sectionHeading: {
    ...typography.headlineSm,
    color: colors.onSurface,
  },
  chipsScroll: {
    gap: spacing.xs,
    paddingVertical: 4,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceContainerLowest,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  chipEmoji: { fontSize: 16 },
  chipText: {
    ...typography.labelSm,
    color: colors.onSurface,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  viewAllText: {
    ...typography.labelSm,
    color: colors.secondary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardId: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.outline,
    letterSpacing: 0.8,
  },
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
  badgeText: {
    ...typography.labelSm,
    fontSize: 11,
  },
  deptRow: { marginTop: -2 },
  cardDept: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
  },
  progressTrack: {
    height: 6,
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.full,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: { height: '100%', borderRadius: radii.full },
  thumbWrapper: {
    width: '100%',
    height: 120,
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 4,
  },
  cardTime: {
    fontSize: 11,
    color: colors.outline,
  },
  cardAction: {
    ...typography.labelSm,
    color: colors.secondary,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 30,
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: { fontSize: 36, marginBottom: 4 },
  emptyTitle: {
    ...typography.headlineSm,
    color: colors.onSurface,
  },
  emptySub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.lg,
    height: 44,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    ...shadows.sm,
  },
  emptyBtnText: {
    ...typography.labelLg,
    color: colors.onSecondary,
    fontWeight: '700',
  },
})
