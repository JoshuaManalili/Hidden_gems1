/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1C1917', // Off-black (Stone 900)
    background: '#F5F5F4', // Warm cream (Stone 100)
    backgroundElement: '#E7E5E4', // Soft grey-cream (Stone 200)
    backgroundSelected: '#D6D3D1', // Medium grey-cream (Stone 300)
    textSecondary: '#78716C', // Muted charcoal (Stone 500)
    primary: '#B45309', // Luxurious Amber/Gold
    primaryDark: '#92400E', // Darker Amber for pressed states
    primaryLight: '#FEF3C7', // Very light Amber
    white: '#FFFFFF',
    border: '#E7E5E4',
    gold: '#C5A880',
    goldDark: '#A3835B',
  },
  dark: {
    text: '#F5F5F4', // Warm cream (Stone 100)
    background: '#1C1917', // Deep charcoal (Stone 900)
    backgroundElement: '#292524', // Medium charcoal (Stone 800)
    backgroundSelected: '#44403C', // Accent charcoal (Stone 700)
    textSecondary: '#A8A29E', // Muted grey (Stone 400)
    primary: '#F59E0B', // Bright Gold for dark mode readability
    primaryDark: '#D97706',
    primaryLight: '#78350F',
    white: '#FFFFFF',
    border: '#292524',
    gold: '#C5A880',
    goldDark: '#A3835B',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    rounded: 'System',
    mono: 'Courier',
  },
  default: {
    sans: 'sans-serif',
    serif: 'serif',
    rounded: 'sans-serif',
    mono: 'monospace',
  },
  web: {
    sans: 'Inter, system-ui, sans-serif',
    serif: 'Playfair Display, Georgia, serif',
    rounded: 'system-ui, sans-serif',
    mono: 'monospace',
  },
});

export const Spacing = {
  half: 4,
  one: 8,
  two: 12,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
  seven: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 60, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

