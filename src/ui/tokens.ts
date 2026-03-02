// Design tokens — Black + Lime "Premium Performance"

export const colors = {
  // Base
  bg: '#0B0D10',
  surface: '#12161C',
  surfaceHigh: '#181E27',
  surfacePressed: '#1A1F28',

  // Text
  textPrimary: '#EDEFF2',
  textSecondary: '#A7B0BC',
  textMuted: '#5A6477',
  textInverse: '#0B0D10',

  // Accent — lime (CTA / progress)
  accent: '#B6FF2E',
  accentPressed: '#9EE01A',
  accentDim: '#7DB820',
  accentSoft: 'rgba(182, 255, 46, 0.10)',
  accentGlow: 'rgba(182, 255, 46, 0.20)',
  accentGlowStrong: 'rgba(182, 255, 46, 0.35)',

  // Accent 2 — cyan (graphs / links)
  accent2: '#22D3EE',
  accent2Pressed: '#06B6D4',
  accent2Soft: 'rgba(34, 211, 238, 0.10)',
  accent2Glow: 'rgba(34, 211, 238, 0.20)',

  // Selection pill
  pillBg: '#1A1F28',
  pillActive: '#B6FF2E',
  pillActiveText: '#0B0D10',
  pillText: '#A7B0BC',

  // Borders / dividers
  border: '#232A34',
  borderLight: '#1A1F28',
  borderAccent: 'rgba(182, 255, 46, 0.25)',

  // Status
  success: '#B6FF2E',
  warning: '#FBBF24',
  error: '#EF4444',
  errorSoft: 'rgba(239, 68, 68, 0.12)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 999,
} as const;

// Shadow levels for elevation
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 16,
  },
  accent: {
    shadowColor: '#B6FF2E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  accent2: {
    shadowColor: '#22D3EE',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
} as const;

export const typo = {
  // Display — hero titles
  hero: {
    fontSize: 40,
    fontWeight: '800' as const,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.textPrimary,
  },
  // Display — onboarding titles
  display: {
    fontSize: 32,
    fontWeight: '800' as const,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.textPrimary,
  },
  // Heading
  h1: {
    fontSize: 26,
    fontWeight: '700' as const,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 18,
    fontWeight: '700' as const,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  // Body
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  bodyBold: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  // Caption
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    color: colors.textMuted,
  },
  // Label (overline)
  label: {
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 14,
    letterSpacing: 1.5,
    textTransform: 'uppercase' as const,
    color: colors.textMuted,
  },
  // Button
  button: {
    fontSize: 16,
    fontWeight: '700' as const,
    lineHeight: 20,
    letterSpacing: 0.3,
  },
  // Mono / numbers
  mono: {
    fontSize: 14,
    fontWeight: '600' as const,
    fontVariant: ['tabular-nums'] as const,
    color: colors.textPrimary,
  },
} as const;
