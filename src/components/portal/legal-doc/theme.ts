import { Palette, Surface } from '@/constants/theme';

export const LEGAL_DOC_COLORS = {
  paper: Surface.card,
  canvas: Surface.canvas,
  ink: Palette.neutrals.ink,
  muted: Palette.neutrals.charcoal,
  subtle: Palette.neutrals.ash,
  line: Surface.hairline,
  green: Palette.primary.darkGreen,
  tint: Surface.tint,
  error: Palette.semantic.error,
  errorBg: Palette.semantic.errorLight,
  errorBorder: Palette.semantic.errorBorder,
} as const;
