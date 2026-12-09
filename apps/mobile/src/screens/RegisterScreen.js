/**
 * Register Screen — NMC Civic Portal
 * Citizen account onboarding with real-time field validation.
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

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (name.trim().length < 2) errs.name = 'Full name must be at least 2 characters'
    if (!email.trim() || !email.includes('@')) errs.email = 'Enter a valid email address'
    if (phone.trim().length < 10) errs.phone = 'Enter a valid 10-digit mobile number'
    if (password.length < 8) errs.password = 'Password must be at least 8 characters'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleRegister = async () => {
    if (!validate()) return
    setError('')
    setLoading(true)
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      })
    } catch (err) {
      if (err.errors) {
        const mapped = {}
        err.errors.forEach((e) => {
          mapped[e.path?.[0] || 'general'] = e.message
        })
        setFieldErrors(mapped)
      }
      setError(err.message || 'Registration failed. Please check your information.')
    } finally {
      setLoading(false)
    }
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
        <Pressable style={styles.backLink} onPress={() => navigation.goBack()}>
          <Text style={styles.backLinkText}>← Back to Login</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.heading}>Citizen Registration</Text>
          <Text style={styles.sub}>
            Create your account to file civic complaints, track resolutions, and receive direct updates from Nagpur Municipal Corporation.
          </Text>
        </View>

        <View style={styles.card}>
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorIcon}>⚠️</Text>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={[styles.input, fieldErrors.name && styles.inputError]}
              value={name}
              onChangeText={(txt) => { setName(txt); setFieldErrors({ ...fieldErrors, name: '' }) }}
              placeholder="e.g. Ramesh Deshmukh"
              placeholderTextColor={colors.outline}
            />
            {fieldErrors.name ? <Text style={styles.fieldError}>{fieldErrors.name}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email Address *</Text>
            <TextInput
              style={[styles.input, fieldErrors.email && styles.inputError]}
              value={email}
              onChangeText={(txt) => { setEmail(txt); setFieldErrors({ ...fieldErrors, email: '' }) }}
              placeholder="ramesh@example.com"
              placeholderTextColor={colors.outline}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            {fieldErrors.email ? <Text style={styles.fieldError}>{fieldErrors.email}</Text> : null}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mobile Phone Number *</Text>
            <TextInput
              style={[styles.input, fieldErrors.phone && styles.inputError]}
              value={phone}
              onChangeText={(txt) => { setPhone(txt); setFieldErrors({ ...fieldErrors, phone: '' }) }}
              placeholder="9823012345"
              placeholderTextColor={colors.outline}
              keyboardType="phone-pad"
              maxLength={15}
            />
            {fieldErrors.phone ? <Text style={styles.fieldError}>{fieldErrors.phone}</Text> : null}
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Password *</Text>
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
              </Pressable>
            </View>
            <TextInput
              style={[styles.input, fieldErrors.password && styles.inputError]}
              value={password}
              onChangeText={(txt) => { setPassword(txt); setFieldErrors({ ...fieldErrors, password: '' }) }}
              placeholder="Min 8 characters"
              placeholderTextColor={colors.outline}
              secureTextEntry={!showPassword}
              maxLength={72}
            />
            {fieldErrors.password ? <Text style={styles.fieldError}>{fieldErrors.password}</Text> : null}
          </View>

          <Pressable
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <Text style={styles.primaryButtonText}>Create Account</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.signInLink}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.linkText}>
              Already registered? <Text style={styles.linkBold}>Sign In</Text>
            </Text>
          </Pressable>
        </View>

        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            🛡️ Your contact details are strictly used for verified municipal service communication and tracking updates by NMC Nagpur.
          </Text>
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
    gap: spacing.md,
  },
  backLink: { paddingVertical: spacing.xs },
  backLinkText: {
    ...typography.labelMd,
    color: colors.secondary,
    fontWeight: '600',
  },
  header: { gap: 4 },
  heading: {
    ...typography.headlineLgMobile,
    color: colors.onSurface,
  },
  sub: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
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
  field: { gap: 4 },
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
  inputError: {
    borderColor: colors.error,
    backgroundColor: colors.errorContainer,
  },
  fieldError: {
    ...typography.labelSm,
    color: colors.error,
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
  signInLink: {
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
  noticeBox: {
    backgroundColor: colors.surfaceContainerLow,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  noticeText: {
    ...typography.bodySm,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
})
