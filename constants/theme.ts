/**
 * Kolisa Commerce — Thème clair et mode sombre
 * Clair : blanc lilas, bleu foncé. Sombre : fonds sombres, textes clairs.
 */

import { useMemo } from 'react';
import { Platform } from 'react-native';
import { DefaultTheme } from '@react-navigation/native';
import type { ThemeMode } from '@/lib/db';
import { useStore } from '@/store/useStore';

const whiteLilac = '#F8F8F9';
const darkBlue = '#111439';
const primary = '#635BFF';
const primaryLight = '#7B73FF';
const gradientStart = '#635BFF';
const gradientEnd = '#0A2540';
const gradientMid = '#4F46E5';

// Clair — Surfaces & typo
const background = whiteLilac;
const surface = '#FFFFFF';
const surfaceElevated = '#FFFFFF';
const text = darkBlue;
const textSecondary = '#6B7280';
const textMuted = '#9CA3AF';
const borderLight = '#E5E7EB';

// Sombre — fonds sombres, textes clairs
const darkBg = '#0F111A';
const darkBgSoft = '#161A26';
const darkSurface = '#1C2030';
const darkSurfaceElevated = '#252A3D';
const darkText = '#F0F2F8';
const darkTextSecondary = '#A8B0C4';
const darkTextMuted = '#6B7280';
const darkBorder = '#2D3348';

export const StockStatus = {
  enStock: '#10b981',
  stockBas: '#f59e0b',
  epuise: '#ef4444',
} as const;

export const Colors = {
  light: {
    text: darkBlue,
    textSecondary,
    textMuted,
    background,
    backgroundSoft: '#EEF0F4',
    surface,
    surfaceElevated,
    border: borderLight,
    tint: primary,
    icon: textSecondary,
    tabIconDefault: textMuted,
    tabIconSelected: primary,
    primary,
    primaryLight,
    darkBlue,
    whiteLilac,
    gradientStart,
    gradientEnd,
    gradientMid,
    ...StockStatus,
  },
  dark: {
    text: darkText,
    textSecondary: darkTextSecondary,
    textMuted: darkTextMuted,
    background: darkBg,
    backgroundSoft: darkBgSoft,
    surface: darkSurface,
    surfaceElevated: darkSurfaceElevated,
    border: darkBorder,
    tint: primary,
    icon: darkTextSecondary,
    tabIconDefault: darkTextMuted,
    tabIconSelected: primaryLight,
    primary: primaryLight,
    primaryLight: '#8B85FF',
    darkBlue: darkText,
    whiteLilac: darkBgSoft,
    gradientStart: '#5B54E8',
    gradientEnd: '#161A26',
    gradientMid: '#4F46E5',
    ...StockStatus,
  },
};

// Thème par défaut (utilisé quand le store n'est pas encore prêt, ex. auth)
export const c = Colors.dark;

/** Couleurs selon le mode (pour navigation et composants) */
export function getColors(theme: ThemeMode) {
  return Colors[theme];
}

/** Thème React Navigation selon le mode */
export function getAppTheme(theme: ThemeMode) {
  const colors = Colors[theme];
  return {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };
}

/** Type des couleurs (clair ou sombre) pour les styles dynamiques */
export type ThemeColors = typeof Colors.light;

/** Hook : couleurs du thème actuel (store) pour tout l'écran */
export function useThemeColors(): ThemeColors {
  const { theme } = useStore();
  return useMemo(() => Colors[theme], [theme]);
}

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});
