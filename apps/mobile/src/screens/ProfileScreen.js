/**
 * Profile Screen — NMC Civic Portal
 * Account overview, demo role switcher, emergency contacts directory, and session management.
 */
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import { formatRole } from '../lib/helpers'
import { colors, spacing, typography, radii, shadows } from '../theme'

const ROLES = [
  { key: 'citizen', label: 'Citizen', icon: '👤', desc: 'Report issues & track own complaints' },
  { key: 'field_worker', label: 'Field Worker', icon: '👷', desc: 'View assigned tasks & update status' },
  { key: 'staff', label: 'Dept Staff', icon: '🏛️', desc: 'Triage & assign field crews' },
  { key: 'admin', label: 'Administrator', icon: '🛡️', desc: 'Oversee all municipal operations' },
]

export default function ProfileScreen() {
  const { user, role, logout, login } = useAuth()

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'CP'

  const handleSwitch = async (targetRole) => {
    const roleAccounts = {
      admin: { email: 'admin@nmc.gov.in', pass: 'Password@123' },
      staff: { email: 'staff@nmc.gov.in', pass: 'Password@123' },
      field_worker: { email: 'worker@nmc.gov.in', pass: 'Password@123' },
      citizen: { email: 'citizen@example.com', pass: 'Password@123' },
    }
    const acc = roleAccounts[targetRole]
    if (!acc) {
      Alert.alert('Notice', 'Please sign out and log in with your worker credentials.')
      return
    }
    try {
      await login(acc.email, acc.pass)
      Alert.alert('Role Switched', `Authenticated with backend as ${formatRole(targetRole)}.`)
    } catch (err) {
      Alert.alert('Switch Failed', err.message || 'Could not authenticate')
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile Card */}
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <Text style={styles.name}>{user?.name || 'Civic User'}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{formatRole(role)}</Text>
        </View>

        <View style={styles.divider} />

        <InfoRow label="Email Address" value={user?.email} />
        <InfoRow label="Phone Number" value={user?.phone} />
        {user?.department?.name ? (
          <InfoRow label="Department" value={user.department.name} />
        ) : null}
        {user?.zone ? <InfoRow label="Assigned Zone" value={user.zone} /> : null}
      </View>

      {/* Role Switcher Section (Demo / Pairs testing) */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Switch Role Persona (Demo Mode)</Text>
        <Text style={styles.sectionSub}>
          Instantly test workflows for different civic stakeholders:
        </Text>

        <View style={styles.roleList}>
          {ROLES.map((r) => {
            const isActive = role === r.key
            return (
              <Pressable
                key={r.key}
                style={[styles.roleItem, isActive && styles.roleItemActive]}
                onPress={() => handleSwitch(r.key)}
              >
                <Text style={styles.roleIcon}>{r.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.roleLabel, isActive && styles.roleLabelActive]}>
                    {r.label} {isActive ? '(Current)' : ''}
                  </Text>
                  <Text style={styles.roleDesc}>{r.desc}</Text>
                </View>
                {isActive ? (
                  <Text style={styles.activeCheck}>✓</Text>
                ) : (
                  <Text style={styles.switchArrow}>→</Text>
                )}
              </Pressable>
            )
          })}
        </View>
      </View>

      {/* Emergency & Municipal Contacts */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Municipal Help & Emergency Directory</Text>
        <ContactRow icon="📞" label="NMC Central Control Room" value="1800-233-3764 (Toll-Free)" />
        <ContactRow icon="💧" label="Water Supply Emergency" value="0712-2567003" />
        <ContactRow icon="🚒" label="Fire & Rescue Services" value="101" />
        <ContactRow icon="🚑" label="Ambulance Emergency" value="108" />
        <ContactRow icon="👮" label="Police Control Room" value="112" />
      </View>

      {/* Sign Out */}
      <Pressable style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>

      <View style={styles.footer}>
        <Text style={styles.version}>Nagpur Municipal Corporation (NMC)</Text>
        <Text style={styles.subVersion}>Civic Portal Mobile • v1.0.0 (Expo SDK 58)</Text>
      </View>
    </ScrollView>
  )
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  )
}

function ContactRow({ icon, label, value }) {
  return (
    <View style={styles.contactRow}>
      <Text style={styles.contactIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.contactLabel}>{label}</Text>
        <Text style={styles.contactValue}>{value}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.margin, paddingBottom: 110, gap: spacing.md },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    marginTop: spacing.sm,
    ...shadows.sm,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    ...shadows.sm,
  },
  avatarText: {
    ...typography.headlineMd,
    color: colors.onPrimary,
    fontWeight: '700',
  },
  name: { ...typography.headlineMd, color: colors.onSurface },
  roleBadge: {
    backgroundColor: colors.secondaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
    marginTop: 2,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.onSecondaryFixed,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: colors.outlineVariant,
    marginVertical: spacing.sm,
  },
  infoRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  infoLabel: { ...typography.bodySm, color: colors.onSurfaceVariant },
  infoValue: { ...typography.labelSm, color: colors.onSurface, fontWeight: '600' },

  sectionCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...shadows.sm,
  },
  sectionTitle: { ...typography.headlineSm, color: colors.onSurface },
  sectionSub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
    marginTop: -2,
  },
  roleList: { gap: spacing.xs, marginTop: 4 },
  roleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  roleItemActive: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondaryFixed,
  },
  roleIcon: { fontSize: 22 },
  roleLabel: { ...typography.labelMd, color: colors.onSurface },
  roleLabelActive: { color: colors.secondary, fontWeight: '700' },
  roleDesc: { fontSize: 11, color: colors.onSurfaceVariant, marginTop: 2 },
  activeCheck: { color: colors.secondary, fontWeight: '700', fontSize: 16 },
  switchArrow: { color: colors.outline, fontSize: 16 },

  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  contactIcon: { fontSize: 20 },
  contactLabel: { fontSize: 11, color: colors.onSurfaceVariant },
  contactValue: { ...typography.labelSm, color: colors.secondary, fontWeight: '700' },

  logoutBtn: {
    height: 48,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  logoutText: { ...typography.labelLg, color: colors.error, fontWeight: '700' },

  footer: { alignItems: 'center', paddingVertical: spacing.sm, gap: 2 },
  version: { fontSize: 11, color: colors.outline, fontWeight: '600' },
  subVersion: { fontSize: 10, color: colors.outline },
})
