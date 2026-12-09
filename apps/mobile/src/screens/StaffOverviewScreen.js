/**
 * Staff & Admin Overview Screen — NMC Civic Portal
 * Features high-level metrics, dispatch triage queues, and a comprehensive Three-Dots (⋮) Admin Menu
 * providing access to Users & Crews, Municipal Departments, Categories, and Quick Lodge.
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
  ScrollView,
  Modal,
  TextInput,
  Alert,
  Image,
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getComplaints,
  getComplaintSummary,
  getUsers,
  getDepartments,
  getCategories,
} from '../api/endpoints'
import client from '../api/client'
import { useAuth } from '../context/AuthContext'
import {
  getStatusConfig,
  formatComplaintId,
  timeAgo,
  formatRole,
} from '../lib/helpers'
import { colors, spacing, typography, radii, shadows } from '../theme'

export default function StaffOverviewScreen({ navigation }) {
  const { user, isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('triage') // 'triage' | 'active' | 'resolved'

  // Admin three-dots menu state
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeModal, setActiveModal] = useState(null) // 'users' | 'departments' | 'categories' | 'create_user' | null
  const [userRoleFilter, setUserRoleFilter] = useState('all')

  // Create user form state
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPhone, setNewUserPhone] = useState('')
  const [newUserRole, setNewUserRole] = useState('staff')
  const [newUserDept, setNewUserDept] = useState('')
  const [newUserPass, setNewUserPass] = useState('Password@123')
  const [creatingUser, setCreatingUser] = useState(false)

  // Summary stats query
  const { data: summaryData } = useQuery({
    queryKey: ['complaints', 'summary'],
    queryFn: () => getComplaintSummary(),
    select: (res) => res.data?.summary,
  })

  // Complaints list query
  const { data: complaintsData, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints(),
    select: (res) => res.data?.complaints || [],
  })

  // Users query for Admin
  const { data: usersData, refetch: refetchUsers } = useQuery({
    queryKey: ['admin_users'],
    queryFn: () => getUsers(),
    select: (res) => res.data?.users || [],
    enabled: activeModal === 'users' || activeModal === 'create_user',
  })

  // Departments query
  const { data: departmentsData } = useQuery({
    queryKey: ['departments'],
    queryFn: () => getDepartments(),
    select: (res) => res.data?.departments || [],
    enabled: activeModal === 'departments' || activeModal === 'create_user',
  })

  // Categories query
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategories(),
    select: (res) => res.data?.categories || [],
    enabled: activeModal === 'categories',
  })

  const complaints = complaintsData || []
  const summary = summaryData || {
    total: complaints.length,
    submitted: complaints.filter((c) => c.status === 'Submitted').length,
    underReview: complaints.filter((c) => c.status === 'Under Review').length,
    assigned: complaints.filter((c) => c.status === 'Assigned').length,
    inProgress: complaints.filter((c) => c.status === 'In Progress').length,
    resolved: complaints.filter((c) => c.status === 'Resolved').length,
  }

  const triageList = complaints.filter(
    (c) => c.status === 'Submitted' || c.status === 'Under Review' || c.status === 'Reopened'
  )
  const activeList = complaints.filter(
    (c) => c.status === 'Assigned' || c.status === 'In Progress'
  )
  const resolvedList = complaints.filter(
    (c) => c.status === 'Resolved' || c.status === 'Closed'
  )

  const displayedList =
    filter === 'triage' ? triageList : filter === 'active' ? activeList : resolvedList

  const filteredUsers = (usersData || []).filter((u) => {
    if (userRoleFilter === 'all') return true
    return u.role === userRoleFilter
  })

  const handleCreateUser = async () => {
    if (!newUserName.trim() || !newUserEmail.trim() || !newUserPhone.trim()) {
      Alert.alert('Required Fields', 'Please fill name, email, and phone.')
      return
    }
    setCreatingUser(true)
    try {
      await client.post('/users', {
        name: newUserName.trim(),
        email: newUserEmail.trim().toLowerCase(),
        phone: newUserPhone.trim(),
        password: newUserPass,
        role: newUserRole,
        department: newUserDept || undefined,
      })
      Alert.alert('Success', `${newUserName} created with role ${newUserRole}.`)
      setNewUserName('')
      setNewUserEmail('')
      setNewUserPhone('')
      refetchUsers()
      setActiveModal('users')
    } catch (err) {
      Alert.alert('Creation Failed', err.message || 'Could not create user.')
    } finally {
      setCreatingUser(false)
    }
  }

  const renderItem = useCallback(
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
              {item.resolutionImageUrl ? (
                <View style={styles.thumbProofTag}>
                  <Text style={styles.thumbProofText}>✓ Proof</Text>
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>
              🏛️ {item.assignedDepartment?.name || 'Department Desk'}
            </Text>
            <Text style={styles.metaText}>
              👷 {item.assignedFieldWorker?.name || 'Unassigned'}
            </Text>
          </View>

          <View style={styles.cardFooter}>
            <Text style={styles.timeText}>Updated {timeAgo(item.updatedAt || item.createdAt)}</Text>
            <Text style={styles.inspectText}>Manage & Assign →</Text>
          </View>
        </Pressable>
      )
    },
    [navigation]
  )

  return (
    <View style={styles.container}>
      <FlatList
        data={displayedList}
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
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            {/* Top Bar with Three-Dots Menu Button */}
            <View style={styles.topBar}>
              <View style={{ flex: 1 }}>
                <Text style={styles.heading}>
                  {isAdmin ? 'Municipal Command Center' : 'Operations Dispatch Desk'}
                </Text>
                <Text style={styles.subHeading}>
                  {user?.name} • {user?.department?.name || 'Nagpur Central Municipal Desk'}
                </Text>
              </View>

              {/* Three-Dots Menu Button (⋮) */}
              <Pressable
                style={styles.threeDotsBtn}
                onPress={() => setMenuOpen(true)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.threeDotsText}>⋮</Text>
              </Pressable>
            </View>

            {/* Metrics Scroll */}
            <Text style={styles.sectionHeading}>Live Department Metrics</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.metricsRow}
            >
              <View style={[styles.metricCard, { borderColor: colors.secondary }]}>
                <Text style={styles.metricVal}>{summary.total}</Text>
                <Text style={styles.metricLabel}>Total Filed</Text>
              </View>
              <View style={[styles.metricCard, { borderColor: colors.statusAmber }]}>
                <Text style={[styles.metricVal, { color: colors.statusAmber }]}>
                  {summary.submitted + (summary.underReview || 0)}
                </Text>
                <Text style={styles.metricLabel}>Needs Triage</Text>
              </View>
              <View style={[styles.metricCard, { borderColor: colors.statusPurple }]}>
                <Text style={[styles.metricVal, { color: colors.statusPurple }]}>
                  {(summary.assigned || 0) + (summary.inProgress || 0)}
                </Text>
                <Text style={styles.metricLabel}>Active in Field</Text>
              </View>
              <View style={[styles.metricCard, { borderColor: colors.statusEmerald }]}>
                <Text style={[styles.metricVal, { color: colors.statusEmerald }]}>
                  {summary.resolved || 0}
                </Text>
                <Text style={styles.metricLabel}>Resolved</Text>
              </View>
            </ScrollView>

            {/* Triage Tabs */}
            <View style={styles.queueHeader}>
              <Text style={styles.sectionHeading}>Operations Dispatch Queue</Text>
              <View style={styles.filterTabs}>
                <Pressable
                  style={[styles.filterTab, filter === 'triage' && styles.filterTabActive]}
                  onPress={() => setFilter('triage')}
                >
                  <Text style={[styles.filterTabText, filter === 'triage' && styles.filterTabTextActive]}>
                    Triage ({triageList.length})
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.filterTab, filter === 'active' && styles.filterTabActive]}
                  onPress={() => setFilter('active')}
                >
                  <Text style={[styles.filterTabText, filter === 'active' && styles.filterTabTextActive]}>
                    In Field ({activeList.length})
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.filterTab, filter === 'resolved' && styles.filterTabActive]}
                  onPress={() => setFilter('resolved')}
                >
                  <Text style={[styles.filterTabText, filter === 'resolved' && styles.filterTabTextActive]}>
                    Resolved ({resolvedList.length})
                  </Text>
                </Pressable>
              </View>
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
            <View style={styles.empty}>
              <Text style={{ fontSize: 36 }}>📋</Text>
              <Text style={styles.emptyTitle}>Queue Is Clear</Text>
              <Text style={styles.emptySub}>
                There are no complaints currently awaiting action in this queue.
              </Text>
            </View>
          )
        }
      />

      {/* ──────────────── THREE-DOTS (⋮) MENU SHEET ──────────────── */}
      <Modal visible={menuOpen} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <View style={styles.menuSheet}>
            <View style={styles.menuHeaderRow}>
              <Text style={styles.menuTitle}>Municipal Admin Menu</Text>
              <Pressable onPress={() => setMenuOpen(false)}>
                <Text style={styles.menuCloseBtn}>✕</Text>
              </Pressable>
            </View>
            <Text style={styles.menuSub}>Control Center management options</Text>

            <View style={styles.menuItemsList}>
              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  setMenuOpen(false)
                  setActiveModal('users')
                }}
              >
                <Text style={styles.menuOptionIcon}>👥</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuOptionTitle}>Users & Workforce Crews</Text>
                  <Text style={styles.menuOptionDesc}>Manage staff, field technicians & citizens</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  setMenuOpen(false)
                  setActiveModal('departments')
                }}
              >
                <Text style={styles.menuOptionIcon}>🏛️</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuOptionTitle}>Municipal Departments</Text>
                  <Text style={styles.menuOptionDesc}>Directory of 5 civic engineering departments</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  setMenuOpen(false)
                  setActiveModal('categories')
                }}
              >
                <Text style={styles.menuOptionIcon}>🏷️</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuOptionTitle}>Complaint Categories & SLAs</Text>
                  <Text style={styles.menuOptionDesc}>Grievance taxonomy & department assignments</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  setMenuOpen(false)
                  navigation.navigate('ReportTab')
                }}
              >
                <Text style={styles.menuOptionIcon}>📢</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuOptionTitle}>Lodge New Civic Complaint</Text>
                  <Text style={styles.menuOptionDesc}>File an issue with GPS pin & photo evidence</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  setMenuOpen(false)
                  navigation.navigate('ProfileTab')
                }}
              >
                <Text style={styles.menuOptionIcon}>👤</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuOptionTitle}>Admin Profile & Settings</Text>
                  <Text style={styles.menuOptionDesc}>Officer credentials & emergency helplines</Text>
                </View>
                <Text style={styles.menuArrow}>→</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>

      {/* ──────────────── 1. USERS & CREWS MODAL ──────────────── */}
      <Modal visible={activeModal === 'users'} transparent animationType="slide">
        <View style={styles.fullModalOverlay}>
          <View style={styles.fullModalContainer}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalMainTitle}>Users & Field Crews</Text>
                <Text style={styles.modalMainSub}>
                  {usersData?.length || 0} registered portal accounts
                </Text>
              </View>
              <Pressable style={styles.closeRoundBtn} onPress={() => setActiveModal(null)}>
                <Text style={styles.closeRoundBtnText}>✕</Text>
              </Pressable>
            </View>

            {/* Role filter chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleChipsRow}>
              {['all', 'field_worker', 'staff', 'citizen', 'admin'].map((r) => (
                <Pressable
                  key={r}
                  style={[styles.roleChip, userRoleFilter === r && styles.roleChipActive]}
                  onPress={() => setUserRoleFilter(r)}
                >
                  <Text style={[styles.roleChipText, userRoleFilter === r && styles.roleChipTextActive]}>
                    {r === 'all' ? 'All Roles' : formatRole(r)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {isAdmin && (
              <Pressable
                style={styles.addUserPrimaryBtn}
                onPress={() => setActiveModal('create_user')}
              >
                <Text style={styles.addUserPrimaryBtnText}>+ Add New Staff or Field Worker</Text>
              </Pressable>
            )}

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {filteredUsers.map((u) => (
                <View key={u._id || u.id} style={styles.userListItem}>
                  <View style={styles.userAvatar}>
                    <Text style={styles.userAvatarText}>{u.name?.charAt(0) || 'U'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.userName}>{u.name}</Text>
                    <Text style={styles.userEmail}>{u.email}</Text>
                    <Text style={styles.userPhone}>📞 {u.phone || 'No phone'}</Text>
                  </View>
                  <View style={styles.userRolePill}>
                    <Text style={styles.userRolePillText}>{formatRole(u.role)}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ──────────────── 2. CREATE USER MODAL ──────────────── */}
      <Modal visible={activeModal === 'create_user'} transparent animationType="slide">
        <View style={styles.fullModalOverlay}>
          <View style={styles.fullModalContainer}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalMainTitle}>Create Personnel Account</Text>
                <Text style={styles.modalMainSub}>Provision staff or field worker credentials</Text>
              </View>
              <Pressable style={styles.closeRoundBtn} onPress={() => setActiveModal('users')}>
                <Text style={styles.closeRoundBtnText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={{ flex: 1, gap: 12 }} showsVerticalScrollIndicator={false}>
              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Full Name *</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={newUserName}
                  onChangeText={setNewUserName}
                  placeholder="e.g. Ramesh Patil"
                  placeholderTextColor={colors.outline}
                />
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Email Address *</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={newUserEmail}
                  onChangeText={setNewUserEmail}
                  placeholder="name@nmc.gov.in"
                  placeholderTextColor={colors.outline}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Phone Number *</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={newUserPhone}
                  onChangeText={setNewUserPhone}
                  placeholder="9876543210"
                  placeholderTextColor={colors.outline}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Role *</Text>
                <View style={styles.roleSelectRow}>
                  {['field_worker', 'staff', 'admin'].map((rk) => (
                    <Pressable
                      key={rk}
                      style={[styles.roleSelectBtn, newUserRole === rk && styles.roleSelectBtnActive]}
                      onPress={() => setNewUserRole(rk)}
                    >
                      <Text style={[styles.roleSelectText, newUserRole === rk && styles.roleSelectTextActive]}>
                        {formatRole(rk)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Department (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ gap: 6 }}>
                  {(departmentsData || []).map((d) => (
                    <Pressable
                      key={d._id}
                      style={[styles.deptChip, newUserDept === d._id && styles.deptChipActive]}
                      onPress={() => setNewUserDept(d._id)}
                    >
                      <Text style={[styles.deptChipText, newUserDept === d._id && styles.deptChipTextActive]}>
                        {d.name}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.fieldLabel}>Default Password</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={newUserPass}
                  onChangeText={setNewUserPass}
                  placeholder="Password@123"
                  placeholderTextColor={colors.outline}
                />
              </View>

              <Pressable
                style={[styles.addUserPrimaryBtn, creatingUser && { opacity: 0.6 }]}
                onPress={handleCreateUser}
                disabled={creatingUser}
              >
                {creatingUser ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text style={styles.addUserPrimaryBtnText}>Create Account</Text>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ──────────────── 3. DEPARTMENTS MODAL ──────────────── */}
      <Modal visible={activeModal === 'departments'} transparent animationType="slide">
        <View style={styles.fullModalOverlay}>
          <View style={styles.fullModalContainer}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalMainTitle}>Municipal Departments</Text>
                <Text style={styles.modalMainSub}>Nagpur Municipal Corporation divisions</Text>
              </View>
              <Pressable style={styles.closeRoundBtn} onPress={() => setActiveModal(null)}>
                <Text style={styles.closeRoundBtnText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {(departmentsData || []).map((dept) => (
                <View key={dept._id} style={styles.deptCardItem}>
                  <Text style={styles.deptCardTitle}>🏛️ {dept.name}</Text>
                  <Text style={styles.deptCardDesc}>{dept.description}</Text>
                  <View style={styles.deptContactBox}>
                    <Text style={styles.deptContactText}>📧 {dept.contactEmail || 'desk@nmc.gov.in'}</Text>
                    {dept.contactPhone ? (
                      <Text style={styles.deptContactText}>📞 {dept.contactPhone}</Text>
                    ) : null}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ──────────────── 4. CATEGORIES MODAL ──────────────── */}
      <Modal visible={activeModal === 'categories'} transparent animationType="slide">
        <View style={styles.fullModalOverlay}>
          <View style={styles.fullModalContainer}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalMainTitle}>Complaint Categories</Text>
                <Text style={styles.modalMainSub}>Civic grievance taxonomy & SLA rules</Text>
              </View>
              <Pressable style={styles.closeRoundBtn} onPress={() => setActiveModal(null)}>
                <Text style={styles.closeRoundBtnText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
              {(categoriesData || []).map((cat) => (
                <View key={cat._id} style={styles.catCardItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.catCardName}>{cat.name}</Text>
                    <Text style={styles.catCardDept}>
                      Mapped Department: {cat.defaultDepartment?.name || 'Assigned automatically'}
                    </Text>
                  </View>
                  <View style={styles.slaBadge}>
                    <Text style={styles.slaBadgeText}>24-48h SLA</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  list: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  headerBlock: { gap: spacing.sm, marginBottom: spacing.xs },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
  },
  heading: { ...typography.headlineLgMobile, color: colors.onSurface },
  subHeading: { ...typography.bodySm, color: colors.secondary, fontWeight: '600', marginTop: 2 },
  threeDotsBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  threeDotsText: { fontSize: 24, fontWeight: '700', color: colors.onSurface, lineHeight: 26 },
  sectionHeading: { ...typography.headlineSm, color: colors.onSurface, marginTop: 4 },
  metricsRow: { gap: spacing.sm, paddingVertical: 4 },
  metricCard: {
    minWidth: 100,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    ...shadows.sm,
  },
  metricVal: { fontSize: 24, fontWeight: '700', color: colors.secondary },
  metricLabel: { fontSize: 11, color: colors.onSurfaceVariant, marginTop: 2 },
  queueHeader: { gap: spacing.xs, marginTop: spacing.xs },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceContainer,
    borderRadius: radii.xl,
    padding: 3,
    gap: 3,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabActive: {
    backgroundColor: colors.surfaceContainerLowest,
    ...shadows.sm,
  },
  filterTabText: { fontSize: 11, color: colors.onSurfaceVariant, fontWeight: '600' },
  filterTabTextActive: { color: colors.secondary, fontWeight: '700' },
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
  thumbWrapper: {
    width: '100%',
    height: 125,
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
  thumbProofTag: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(6, 78, 59, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  thumbProofText: { fontSize: 9, color: '#a7f3d0', fontWeight: '700' },
  cardId: { fontSize: 11, fontWeight: '700', color: colors.outline, letterSpacing: 0.8 },
  cardTitle: { ...typography.headlineSm, color: colors.onSurface, marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  metaText: { fontSize: 12, color: colors.onSurfaceVariant },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  timeText: { fontSize: 11, color: colors.outline },
  inspectText: { ...typography.labelSm, color: colors.secondary, fontWeight: '700' },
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

  /* Three-dots menu sheet styles */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    paddingBottom: 40,
    gap: spacing.sm,
    ...shadows.lg,
  },
  menuHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuTitle: { ...typography.headlineMd, color: colors.onSurface },
  menuCloseBtn: { fontSize: 18, color: colors.outline, padding: 4 },
  menuSub: { ...typography.bodySm, color: colors.onSurfaceVariant, marginTop: -4 },
  menuItemsList: { gap: spacing.xs, marginTop: spacing.sm },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  menuOptionIcon: { fontSize: 24 },
  menuOptionTitle: { ...typography.labelMd, color: colors.onSurface, fontWeight: '700' },
  menuOptionDesc: { fontSize: 11, color: colors.onSurfaceVariant, marginTop: 2 },
  menuArrow: { fontSize: 18, color: colors.outline, fontWeight: '700' },

  /* Full screen modals (Users, Departments, Categories) */
  fullModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  fullModalContainer: {
    height: '85%',
    backgroundColor: colors.surfaceContainerLowest,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalMainTitle: { ...typography.headlineMd, color: colors.onSurface },
  modalMainSub: { ...typography.bodySm, color: colors.onSurfaceVariant },
  closeRoundBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeRoundBtnText: { fontSize: 16, color: colors.onSurface, fontWeight: '700' },
  roleChipsRow: { maxHeight: 36 },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
    marginRight: 6,
  },
  roleChipActive: { backgroundColor: colors.secondary },
  roleChipText: { fontSize: 11, color: colors.onSurfaceVariant, fontWeight: '600' },
  roleChipTextActive: { color: colors.onSecondary, fontWeight: '700' },
  addUserPrimaryBtn: {
    height: 44,
    backgroundColor: colors.secondary,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addUserPrimaryBtnText: { ...typography.labelMd, color: colors.onSecondary, fontWeight: '700' },
  userListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.xs,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { ...typography.labelMd, color: colors.onPrimary, fontWeight: '700' },
  userName: { ...typography.labelMd, color: colors.onSurface },
  userEmail: { fontSize: 11, color: colors.onSurfaceVariant },
  userPhone: { fontSize: 11, color: colors.outline },
  userRolePill: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  userRolePillText: { fontSize: 10, fontWeight: '700', color: colors.onSurface },

  /* Create User Form */
  fieldBlock: { gap: 4 },
  fieldLabel: { ...typography.labelSm, color: colors.onSurface },
  fieldInput: {
    height: 44,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...typography.bodySm,
    color: colors.onSurface,
  },
  roleSelectRow: { flexDirection: 'row', gap: 6 },
  roleSelectBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleSelectBtnActive: { backgroundColor: colors.secondary },
  roleSelectText: { fontSize: 11, color: colors.onSurfaceVariant },
  roleSelectTextActive: { color: colors.onSecondary, fontWeight: '700' },
  deptChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceContainer,
  },
  deptChipActive: { backgroundColor: colors.primary },
  deptChipText: { fontSize: 11, color: colors.onSurfaceVariant },
  deptChipTextActive: { color: colors.onPrimary, fontWeight: '700' },

  /* Department & Category Cards */
  deptCardItem: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.sm,
    gap: 4,
  },
  deptCardTitle: { ...typography.labelLg, color: colors.onSurface, fontWeight: '700' },
  deptCardDesc: { ...typography.bodySm, color: colors.onSurfaceVariant },
  deptContactBox: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  deptContactText: { fontSize: 11, color: colors.secondary, fontWeight: '600' },
  catCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginBottom: spacing.xs,
  },
  catCardName: { ...typography.labelMd, color: colors.onSurface, fontWeight: '700' },
  catCardDept: { fontSize: 11, color: colors.onSurfaceVariant, marginTop: 2 },
  slaBadge: {
    backgroundColor: colors.statusEmeraldBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  slaBadgeText: { fontSize: 10, color: colors.statusEmerald, fontWeight: '700' },
})
