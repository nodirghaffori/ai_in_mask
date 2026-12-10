import { makeColors } from './make-colors.js'

// Ярко-красная тема: насыщенные красные фоны и чисто-красные акценты.
// Днём — ярко-розово-красная, вечером — густой тёмно-красный.
export const red = makeColors({
  label: 'Ярко-красная',
  roles: { accent: '#ff0000', danger: '#ff1f1f', success: '#2f9e44', warning: '#ffb000', pro: '#c2189b' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ffb8b8',
        'surface-1': '#ffc9c9',
        'surface-2': '#ffdada',
        'text-primary': '#2a0004',
        'text-secondary': '#4d0a10',
        'text-muted': '#6b1219',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#4a0006',
        'surface-1': '#5c0009',
        'surface-2': '#6b000b',
        'surface-3': '#73000d',
        'text-primary': '#fff0f0',
        'text-secondary': '#ffd0d2',
        'text-muted': '#ffb3b7',
      },
    },
  },
})
