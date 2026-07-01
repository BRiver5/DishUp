/**
 * DishUp design tokens — editorial black-and-white minimalism.
 * Serif display for headings, clean sans for body.
 */

export const colors = {
  background: '#FDFDFD',
  surface: '#FFFFFF',
  card: '#F2F2F2',
  cardAlt: '#F5F5F5',
  text: '#111111',
  textSoft: '#1A1A1A',
  textMuted: '#8A8A8A',
  border: '#E4E4E4',
  black: '#111111',
  white: '#FFFFFF',
  star: '#F5A623',
  track: '#ECECEC',
  danger: '#D14343',
  overlay: 'rgba(255,255,255,0.9)',
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

// Font families are loaded in app/_layout.tsx via expo-font.
export const fonts = {
  serif: 'PlayfairDisplay_700Bold',
  serifRegular: 'PlayfairDisplay_400Regular',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansBold: 'Inter_700Bold',
} as const;

export const type = {
  screenTitle: { fontFamily: fonts.serif, fontSize: 34, color: colors.text },
  wordmark: { fontFamily: fonts.serif, fontSize: 26, color: colors.text },
  cardTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.text },
  sectionTitle: { fontFamily: fonts.sansBold, fontSize: 20, color: colors.text },
  label: { fontFamily: fonts.sansBold, fontSize: 15, color: colors.text },
  body: { fontFamily: fonts.sans, fontSize: 15, color: colors.text },
  bodyMuted: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  statValue: { fontFamily: fonts.serif, fontSize: 26, color: colors.text },
} as const;

export const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'desserts'] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
