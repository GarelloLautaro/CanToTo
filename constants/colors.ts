// Brand colors extraídos del logo: rojo #CC1A1A, dorado #F0AE00
export const Brand = {
  red: '#CC1A1A',
  redDark: '#A01212',
  redLight: '#FFF0F0',
  redMuted: '#E88080',
  redDeep: '#7A0000',
  gold: '#F0AE00',
  goldLight: '#FFF8E1',
  goldDark: '#B07E00',
} as const;

export type Theme = {
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  separator: string;
  primary: string;
  primaryLight: string;
  primaryMuted: string;
  inputBg: string;
  inputBorder: string;
};

export const Colors: { light: Theme; dark: Theme } = {
  light: {
    background: '#FFFFFF',
    surface: '#FFF0F0',
    card: '#FFF8F8',
    text: '#1F2937',
    textSecondary: '#6B7280',
    border: '#F5C6C6',
    separator: '#FCE8E8',
    primary: Brand.red,
    primaryLight: Brand.redLight,
    primaryMuted: Brand.redMuted,
    inputBg: '#FFF8F8',
    inputBorder: '#E5C0C0',
  },
  dark: {
    background: '#1A0A0A',
    surface: '#2D1212',
    card: '#1F1010',
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    border: '#4A2020',
    separator: '#2D1212',
    primary: '#E84444',
    primaryLight: '#4A1515',
    primaryMuted: '#8B3030',
    inputBg: '#1F1010',
    inputBorder: '#4A2020',
  },
};
