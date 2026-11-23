import '@/global.css';
import { moderateScale, scaleFontSize } from '@/utils/use-responsive';
import { Platform } from 'react-native';

// Color Palette Tokens
export const Palette = {
  primary: {
    forestGreen: '#1A5C3A',  // Brand, CTAs, headings
    darkGreen: '#0F3D26',    // Pressed states, dark text on light bg
    deepForest: '#072918',   // Darkest shade, rare use
    lightGreen: '#E8F5ED',   // Backgrounds, callout tints
    paleGreen: '#F2F9F5',    // Subtle surface tints
  },
  accent: {
    gold: '#C99A06',         // Milestones, celebration moments, badges
    warmGold: '#E5B80B',     // Hover states on gold elements
    paleGold: '#FFF8E8',     // Gold tint backgrounds
    darkGold: '#9A7504',     // Gold text on light backgrounds
  },
  neutrals: {
    ink: '#1A1A1A',          // Primary body text
    charcoal: '#2C2C2C',     // Secondary body text
    slate: '#4A4A4A',        // Tertiary text, labels
    ash: '#6B6B6B',          // Muted text, placeholders
    silver: '#9A9A9A',       // Disabled text
    fog: '#C8C8C8',          // Borders, dividers
    mist: '#E8E8E8',         // Subtle borders
    border: '#E5E7EB',       // Standard card/input border
    lightGrey: '#F9FAFB',    // Subtle surface/input background
    offWhite: '#F7F9F7',     // Page scroll background
    cloud: '#F4F4F2',        // Input backgrounds
    snow: '#FAFAFA',         // Page background
    white: '#FFFFFF',        // Cards, surfaces
  },
  semantic: {
    success: '#1A5C3A',
    successGreen: '#059669',
    successLight: '#E8F5ED',
    successBg: '#D1FAE5',
    warning: '#D97706',
    warningLight: '#FFF8E8',
    warningBg: '#FEF3C7',
    warningBorder: '#FCD34D',
    error: '#B91C1C',
    errorLight: '#FEF2F2',
    errorBg: '#FEE2E2',
    errorBorder: '#FCA5A5',
    info: '#2E6DA4',
    infoLight: '#E8F0FA',
    brandBlue: '#2563EB',
  },
  partner: {
    partnerA: '#1A5C3A',
    partnerB: '#C99A06',
  }
} as const;

// Architectural Calm Semantic Surface & Border Tokens (Wave 1 Foundation)
export const Surface = {
  canvas: '#F7F8F6',       // Warm neutral page canvas
  card: '#FFFFFF',         // Crisp elevated / bordered card surface
  subtle: '#F3F4F2',       // Subtle secondary container / chip fill
  muted: '#ECEEEB',        // Muted inactive surface
  tint: '#F2F9F5',         // Gentle brand tint surface
  hairline: '#E6E8E6',     // Restrained 1px divider / card hairline
  inputBorder: '#D4D8D4',  // Calm unfocused form input border
  inputFocus: '#1A5C3A',   // Authoritative focused form input border
} as const;

// Disciplined 4-Tier Radius Scale (Wave 1 Foundation)
export const Radii = {
  sm: 8,                   // Small tags, compact chips
  md: 12,                  // Inputs, buttons, standard rows
  lg: 16,                  // Cards, sheets, modals
  pill: 9999,              // Avatars, circular icon buttons, pills
} as const;

// Minimum Accessible Touch Target
export const TouchTarget = {
  min: 44,
} as const;

// Backward Compatibility Colors object (keeping keys exact)
export const Colors = {
  light: {
    text: Palette.neutrals.ink,
    background: Palette.neutrals.snow,
    backgroundElement: Palette.neutrals.white,
    backgroundSelected: Palette.primary.paleGreen,
    textSecondary: Palette.neutrals.charcoal,
    primary: Palette.primary.forestGreen,
    accent: Palette.accent.gold,
    border: Palette.neutrals.mist,
    error: Palette.semantic.error,
  },
  dark: {
    text: Palette.neutrals.white,
    background: Palette.primary.deepForest,
    backgroundElement: Palette.primary.darkGreen,
    backgroundSelected: Palette.primary.forestGreen,
    textSecondary: Palette.neutrals.fog,
    primary: Palette.primary.lightGreen,
    accent: Palette.accent.warmGold,
    border: Palette.primary.darkGreen,
    error: Palette.semantic.error,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

// Fonts configuration
export const Fonts = Platform.select({
  ios: {
    sans: 'P400',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'P400',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'P400',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

// Spacing Scale Tokens (responsively scaled)
export const SpacingScale = {
  '2xs': moderateScale(2),
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  base: moderateScale(16), // Default component padding
  lg: moderateScale(20),
  xl: moderateScale(24),
  '2xl': moderateScale(32),
  '3xl': moderateScale(40),
  '4xl': moderateScale(48),
  '5xl': moderateScale(64),
  '6xl': moderateScale(80),
};

// Backward Compatibility Spacing Object
export const Spacing = {
  half: SpacingScale['2xs'],
  one: SpacingScale.xs,
  two: SpacingScale.sm,
  three: SpacingScale.base,
  four: SpacingScale.xl,
  five: SpacingScale['2xl'],
  six: SpacingScale['5xl'],
} as const;

// Border Radius Tokens (responsively scaled)
export const BorderRadius = {
  sm: moderateScale(4),     // Tags, badges, small chips
  md: moderateScale(8),     // Input fields, small cards
  lg: moderateScale(12),    // Cards, modals, bottom sheets
  xl: moderateScale(16),    // Large cards, goal cards
  '2xl': moderateScale(24), // Floating action buttons
  full: 9999,               // Pills, avatar circles, toggle switches
};

// Shadows (Elevation)
export const Shadows = {
  none: Platform.select({
    ios: { shadowColor: 'transparent', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0, shadowRadius: 0 },
    android: { elevation: 0 },
    default: { boxShadow: 'none' }
  }),
  xs: Platform.select({
    ios: { shadowColor: '#000000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    android: { elevation: 1 },
    default: { boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)' }
  }),
  sm: Platform.select({
    ios: { shadowColor: '#000000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4 },
    android: { elevation: 2 },
    default: { boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.08)' }
  }),
  md: Platform.select({
    ios: { shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 12 },
    android: { elevation: 4 },
    default: { boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.10)' }
  }),
  lg: Platform.select({
    ios: { shadowColor: '#000000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24 },
    android: { elevation: 8 },
    default: { boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.12)' }
  }),
  xl: Platform.select({
    ios: { shadowColor: '#1A5C3A', shadowOffset: { width: 0, height: 16 }, shadowOpacity: 0.15, shadowRadius: 40 },
    android: { elevation: 16 },
    default: { boxShadow: '0px 16px 40px rgba(26, 92, 58, 0.15)' }
  }),
} as const;

// Opacity Tokens
export const Opacity = {
  disabled: 0.40,    // Disabled buttons and inputs
  muted: 0.60,       // Muted / secondary elements
  placeholder: 0.45, // Placeholder text
  overlay: 0.50,     // Modal overlays
} as const;

// Typography Poppins Scale (responsively scaled)
export const Typography = {
  displayXL: {
    fontFamily: 'P700',
    fontSize: scaleFontSize(48),
    lineHeight: scaleFontSize(56),
    letterSpacing: -0.02,
  },
  displayL: {
    fontFamily: 'P700',
    fontSize: scaleFontSize(40),
    lineHeight: scaleFontSize(48),
    letterSpacing: -0.02,
  },
  displayM: {
    fontFamily: 'P700',
    fontSize: scaleFontSize(32),
    lineHeight: scaleFontSize(40),
    letterSpacing: -0.01,
  },
  h1: {
    fontFamily: 'P700',
    fontSize: scaleFontSize(28),
    lineHeight: scaleFontSize(36),
    letterSpacing: -0.01,
  },
  h2: {
    fontFamily: 'P600',
    fontSize: scaleFontSize(22),
    lineHeight: scaleFontSize(30),
    letterSpacing: 0,
  },
  h3: {
    fontFamily: 'P600',
    fontSize: scaleFontSize(18),
    lineHeight: scaleFontSize(26),
    letterSpacing: 0,
  },
  h4: {
    fontFamily: 'P500',
    fontSize: scaleFontSize(16),
    lineHeight: scaleFontSize(24),
    letterSpacing: 0,
  },
  bodyL: {
    fontFamily: 'P400',
    fontSize: scaleFontSize(16),
    lineHeight: scaleFontSize(24),
    letterSpacing: 0,
  },
  bodyM: {
    fontFamily: 'P400',
    fontSize: scaleFontSize(14),
    lineHeight: scaleFontSize(22),
    letterSpacing: 0,
  },
  bodyS: {
    fontFamily: 'P400',
    fontSize: scaleFontSize(12),
    lineHeight: scaleFontSize(18),
    letterSpacing: 0,
  },
  labelL: {
    fontFamily: 'P500',
    fontSize: scaleFontSize(14),
    lineHeight: scaleFontSize(20),
    letterSpacing: 0.01,
  },
  labelM: {
    fontFamily: 'P500',
    fontSize: scaleFontSize(12),
    lineHeight: scaleFontSize(16),
    letterSpacing: 0.01,
  },
  labelS: {
    fontFamily: 'P500',
    fontSize: scaleFontSize(11),
    lineHeight: scaleFontSize(14),
    letterSpacing: 0.02,
  },
  caption: {
    fontFamily: 'P400',
    fontSize: scaleFontSize(11),
    lineHeight: scaleFontSize(16),
    letterSpacing: 0.01,
  },
  overline: {
    fontFamily: 'P500',
    fontSize: scaleFontSize(10),
    lineHeight: scaleFontSize(14),
    letterSpacing: 0.08,
    textTransform: 'uppercase' as const,
  },
  monoL: {
    fontFamily: 'P600',
    fontSize: scaleFontSize(20),
    lineHeight: scaleFontSize(28),
  },
  monoM: {
    fontFamily: 'P500',
    fontSize: scaleFontSize(16),
    lineHeight: scaleFontSize(24),
  },
  monoS: {
    fontFamily: 'P400',
    fontSize: scaleFontSize(13),
    lineHeight: scaleFontSize(18),
  },
};

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
