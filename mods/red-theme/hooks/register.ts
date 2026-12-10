import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Soft crimson: warm rose-tinted grays, red accents that do not shout.
const { theme, problems } = makeColors({
  label: 'Red velvet',
  roles: { accent: '#c23b4e', danger: '#b8321f', success: '#4f7d3c', warning: '#b0741a', pro: '#8c3a63' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f3e9e8',
        'surface-1': '#f7efee',
        'surface-2': '#fbf6f5',
        'text-primary': '#2c1d1e',
        'text-secondary': '#55403f',
        'text-muted': '#6d5655',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1d1314',
        'surface-1': '#261a1b',
        'surface-2': '#2f2122',
        'surface-3': '#382829',
        'text-primary': '#f3e6e5',
        'text-secondary': '#d2c0bf',
        'text-muted': '#ae9998',
      },
    },
  },
})

export const PROBLEMS = problems

const LOOK: ThemeSetArgs = { colors: theme }

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })
}
