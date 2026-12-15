/**
 * Palet warna dan token desain terpusat untuk Catlas (UGM Cat & Jogging Atlas).
 * Mempertahankan dukungan mode terang dan gelap lintas platform.
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#16201C',
    background: '#F7F5F0',
    backgroundElement: '#EFECE4',
    backgroundSelected: '#E3DED2',
    textSecondary: '#5A6660',
    card: '#FFFFFF',
    border: '#E2DDD2',
    primary: '#D96B27',
    primarySoft: '#FDECE1',
    primaryOn: '#FFFFFF',
    secondary: '#1E6B52',
    secondarySoft: '#E3F2EC',
    secondaryOn: '#FFFFFF',
    statusSuccess: '#1E6B52',
    statusWarning: '#B45309',
    statusError: '#B91C1C',
  },
  dark: {
    text: '#F4F3EE',
    background: '#111614',
    backgroundElement: '#1B221F',
    backgroundSelected: '#252E2A',
    textSecondary: '#9CA8A2',
    card: '#181F1C',
    border: '#28332E',
    primary: '#F08A4B',
    primarySoft: '#3A2315',
    primaryOn: '#1A110B',
    secondary: '#3EB489',
    secondarySoft: '#163128',
    secondaryOn: '#0B1D17',
    statusSuccess: '#3EB489',
    statusWarning: '#F59E0B',
    statusError: '#F87171',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
