// Sistema de diseño de Timón. Colores, tipografía y medidas salen siempre de aquí.

export const COLORS = {
  background: '#0B0D12',
  surfaceDeep: '#0F1218',
  surface: '#151922',
  surfaceAlt: '#1D222D',
  border: '#262C38',
  borderStrong: '#363D4C',

  primary: '#8B9DFF',
  primaryStrong: '#6E7FF3',
  onPrimary: '#0B0D12',

  text: '#EEF0F5',
  textSoft: '#C3C8D4',
  textMuted: '#8A91A3',
  textSubtle: '#5C6375',
  placeholder: '#677086',

  success: '#3DD68C',
  warning: '#F5B544',
  danger: '#F26D6D',
  dangerStrong: '#DC3B3B',
  info: '#5BC0F8',
};

// Color con transparencia a partir de un hex de 6 dígitos (#RRGGBB)
export const alpha = (hex, opacity) =>
  `${hex}${Math.round(opacity * 255)
    .toString(16)
    .padStart(2, '0')}`;

export const FONT = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const FONT_SIZE = {
  caption: 12,
  small: 14,
  body: 16,
  title: 18,
  heading: 22,
  display: 28,
};

export const SPACING = {
  xs: 5,
  sm: 10,
  md: 15,
  lg: 20,
  xl: 24,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
};

export const BUTTON = {
  height: 44,
  flexDirection: 'row',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 8,
  paddingHorizontal: SPACING.xl,
  borderRadius: RADIUS.pill,
};

export const INPUT = {
  minHeight: 44,
  paddingHorizontal: 12,
  paddingVertical: 10,
  borderRadius: RADIUS.sm,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: COLORS.surfaceAlt,
  color: COLORS.text,
  fontSize: FONT_SIZE.body,
  fontFamily: FONT.regular,
};

export const REFRESH_CONTROL_THEME = {
  colors: [COLORS.primary],
  tintColor: COLORS.primary,
  progressBackgroundColor: COLORS.surface,
};

export const PRIORITIES = {
  1: { label: 'Alta', color: COLORS.danger, icon: 'flag' },
  2: { label: 'Media', color: COLORS.warning, icon: 'flag' },
  3: { label: 'Baja', color: COLORS.textMuted, icon: 'flag-outline' },
};

export const PROJECT_COLORS = ['#8B9DFF', '#5BC0F8', '#3DD68C', '#F5B544', '#F26D6D', '#B79CFF', '#F28AC5'];
