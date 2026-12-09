/**
 * Login Screen — NMC Civic Portal
 * Connects directly to the backend API shared with the web portal.
 * Real validation: only valid registered accounts can log in.
 */
import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { useAuth } from '../context/AuthContext'
import { colors, spacing, typography, radii, shadows } from '../theme'

const DEFAULT_ACCOUNTS = [
  { role: 'Admin Officer', icon: '🛡️', email: 'admin@nmc.gov.in', pass: 'Password@123', color: colors.accent },
  { role: 'Staff Officer', icon: '🏛️', email: 'staff@nmc.gov.in', pass: 'Password@123', color: colors.tertiary },
  { role: 'Field Technician', icon: '👷', email: 'worker@nmc.gov.in', pass: 'Password@123', color: '#059669' },
  { role: 'Citizen User', icon: '👤', email: 'citizen@example.com', pass: 'Password@123', color: colors.secondary },
]

export default function LoginScreen({ navigation }) {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter both email and password.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await login(email.trim().toLowerCase(), password)
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please verify credentials or register.')
    } finally {
      setLoading(false)
    }
  }

  // Only fills form fields; does NOT log in automatically
  const handleSelectAccount = (acc) => {
    setEmail(acc.email)
    setPassword(acc.pass)
    setError('')
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header / Brand */}
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoEmblem}>🏛️</Text>
          </View>
          <Text style={styles.brandTitle}>NMC CIVIC PORTAL</Text>
          <Text style={styles.brandSubtitle}>नागपूर महानगरपालिका • Nagpur Municipal Corporation</Text>
          <View style={styles.officialPill}>
            <Text style={styles.officialText}>OFFICIAL RESIDENT & WORKFORCE APP</Text>
          </View>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Sign In</Text>
          <Text style={styles.cardSub}>
            Sign in with your verified NMC portal account
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={(txt) => { setEmail(txt); setError('') }}
              placeholder="name@example.com"
              placeholderTextColor={colors.outline}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Password</Text>
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </Pressable>
            </View>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={(txt) => { setPassword(txt); setError('') }}
              placeholder="Enter your password"
              placeholderTextColor={colors.outline}
              secureTextEntry={!showPassword}
              maxLength={72}
            />
          </View>

          <Pressable
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={styles.primaryButtonText}>Sign In</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.linkText}>
              New resident? <Text style={styles.linkBold}>Create Citizen Account</Text>
            </Text>
          </Pressable>
        </View>

        {/* Quick Fill Credentials Helper */}
        <View style={styles.demoSection}>
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>QUICK FILL CREDENTIALS</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.demoHint}>
            Tap any role to populate credentials (then tap Sign In):
          </Text>

          <View style={styles.demoGrid}>
            {DEFAULT_ACCOUNTS.map((acc) => (
              <Pressable
                key={acc.role}
                style={[
                  styles.demoChip,
                  email === acc.email && { borderColor: acc.color, backgroundColor: colors.surfaceContainerLow },
                ]}
                onPress={() => handleSelectAccount(acc)}
              >
                <Text style={styles.demoChipIcon}>{acc.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.demoChipRole, { color: acc.color }]}>{acc.role}</Text>
                  <Text style={styles.demoChipEmail} numberOfLines={1}>{acc.email}</Text>
                </View>
                <Text style={styles.fillAction}>Fill ✍️</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.surface },
  container: {
    flexGrow: 1,
    padding: spacing.margin,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoBadge: {
    width: 64,
    height: 64,
    borderRadius: radii.xxl,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    ...shadows.md,
  },
  logoEmblem: { fontSize: 30 },
  brandTitle: {
    ...typography.headlineLgMobile,
    color: colors.primary,
    letterSpacing: 0.5,
  },
  brandSubtitle: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: 2,
  },
  officialPill: {
    marginTop: spacing.sm,
    backgroundColor: colors.secondaryFixed,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  officialText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.onSecondaryFixed,
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    gap: spacing.md,
    ...shadows.sm,
  },
  cardHeading: {
    ...typography.headlineMd,
    color: colors.onSurface,
  },
  cardSub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    marginTop: -4,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.errorContainer,
    padding: spacing.sm,
    borderRadius: radii.md,
  },
  errorIcon: { fontSize: 16 },
  errorText: {
    ...typography.bodySm,
    color: colors.onErrorContainer,
    flex: 1,
  },
  field: { gap: 6 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...typography.labelMd,
    color: colors.onSurface,
  },
  toggleText: {
    ...typography.labelSm,
    color: colors.secondary,
  },
  input: {
    height: 48,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    ...typography.bodyMd,
    color: colors.onSurface,
  },
  primaryButton: {
    height: 48,
    backgroundColor: colors.secondary,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
    ...shadows.sm,
  },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: {
    ...typography.labelLg,
    color: colors.onSecondary,
    fontWeight: '700',
  },
  registerLink: {
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  linkText: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
  },
  linkBold: {
    color: colors.secondary,
    fontWeight: '700',
  },
  demoSection: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outlineVariant,
  },
  dividerText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.outline,
    letterSpacing: 1,
  },
  demoHint: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  demoGrid: {
    gap: spacing.xs,
  },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  demoChipIcon: { fontSize: 20 },
  demoChipRole: {
    ...typography.labelMd,
    fontWeight: '700',
  },
  demoChipEmail: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  fillAction: {
    fontSize: 12,
    color: colors.secondary,
    fontWeight: '600',
  },
})
