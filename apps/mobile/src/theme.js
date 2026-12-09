/**
 * NMC Civic Portal Design System Tokens
 * Matches municipal aesthetics with high-contrast, accessible, and modern styling.
 */

export const colors = {
  // Brand colors
  primary:                '#0f2744', // NMC Civic Navy
  onPrimary:              '#ffffff',
  primaryContainer:       '#1e3a5f',
  onPrimaryContainer:     '#dce4ec',

  secondary:              '#1d4ed8', // Civic Royal Blue
  onSecondary:            '#ffffff',
  secondaryContainer:     '#3b82f6',
  onSecondaryContainer:   '#ffffff',
  secondaryFixed:         '#dbeafe',
  onSecondaryFixed:       '#1e40af',

  accent:                 '#ea580c', // Nagpur Orange accent
  onAccent:               '#ffffff',
  accentContainer:        '#ffedd5',
  onAccentContainer:      '#9a3412',

  tertiary:               '#0f766e', // Teal civic
  onTertiary:             '#ffffff',
  tertiaryFixed:          '#ccfbf1',
  onTertiaryFixedVariant: '#115e59',

  error:                  '#dc2626',
  onError:                '#ffffff',
  errorContainer:         '#fee2e2',
  onErrorContainer:       '#991b1b',

  surface:                '#f8fafc',
  surfaceDim:             '#e2e8f0',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow:    '#f1f5f9',
  surfaceContainer:       '#e2e8f0',
  surfaceContainerHigh:   '#cbd5e1',
  surfaceContainerHighest:'#94a3b8',
  surfaceVariant:         '#e2e8f0',
  surfaceTint:            '#1d4ed8',
  onSurface:              '#0f172a',
  onSurfaceVariant:       '#475569',
  inverseSurface:         '#1e293b',
  inverseOnSurface:       '#f8fafc',

  outline:                '#94a3b8',
  outlineVariant:         '#e2e8f0',

  background:             '#f8fafc',
  onBackground:           '#0f172a',

  // Semantic status colors
  statusBlue:             '#2563eb',
  statusBlueBg:           '#eff6ff',
  statusEmerald:          '#059669',
  statusEmeraldBg:        '#ecfdf5',
  statusAmber:            '#d97706',
  statusAmberBg:          '#fffbeb',
  statusDanger:           '#dc2626',
  statusDangerBg:         '#fef2f2',
  statusPurple:           '#7c3aed',
  statusPurpleBg:         '#f5f3ff',
}

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  margin: 16,
}

export const radii = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  full: 9999,
}

export const shadows = {
  sm: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
}

export const typography = {
  headlineXlMobile: { fontSize: 26, fontWeight: '700', lineHeight: 34, letterSpacing: -0.5 },
  headlineLgMobile: { fontSize: 22, fontWeight: '700', lineHeight: 28, letterSpacing: -0.3 },
  headlineMd:       { fontSize: 18, fontWeight: '600', lineHeight: 24, letterSpacing: -0.2 },
  headlineSm:       { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  bodyLg:           { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  bodyMd:           { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  bodySm:           { fontSize: 12, fontWeight: '400', lineHeight: 18 },
  labelLg:          { fontSize: 15, fontWeight: '600', lineHeight: 22 },
  labelMd:          { fontSize: 13, fontWeight: '600', lineHeight: 18, letterSpacing: 0.1 },
  labelSm:          { fontSize: 11, fontWeight: '600', lineHeight: 14, letterSpacing: 0.4 },
}

const theme = { colors, spacing, radii, shadows, typography }
export default theme
