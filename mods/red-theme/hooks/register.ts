import type { Register, ThemeSetArgs } from 'claude-code'

import { red } from './colors'

const LOOK: ThemeSetArgs = { colors: red.theme }

// Ярко-красный пузырь сообщений пользователя, белый текст.
const BRIGHT: ThemeSetArgs = {
  ...LOOK,
  style: {
    UserMessage: { backgroundColor: '#e00000', color: '#ffffff', radius: 14 },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = red.problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)

    let set
    try {
      set = await $.theme.set(BRIGHT)
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(LOOK)
    }
    if (!set.isDrawn) $.ui.status(set.reason)

    return next(e)
  })
}
