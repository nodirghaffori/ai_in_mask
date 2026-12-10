import { makeColors } from './make-colors.js'

// Красная тема: тёплые красноватые фоны и малиновые акценты.
// Днём — светлая бумага с розоватым оттенком, вечером — тёмное вино.
export const red = makeColors({
  label: 'Красная',
  roles: { accent: '#c1121f', danger: '#e8590c', success: '#2f9e44', warning: '#e0a800', pro: '#9c36b5' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f6e9e8',
        'surface-1': '#faf0ef',
        'surface-2': '#fdf7f6',
        'text-primary': '#2b1214',
        'text-secondary': '#5a3236',
        'text-muted': '#74494d',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c0f11',
        'surface-1': '#261417',
        'surface-2': '#2f191c',
        'surface-3': '#381e22',
        'text-primary': '#f7e6e7',
        'text-secondary': '#d9bfc1',
        'text-muted': '#b7999c',
      },
    },
  },
})
