import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

type $T = Parameters<TestBody>[0]
type OnT = Parameters<TestBody>[1]

const BAND = {
  plugin: 'limits-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 120,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const RUN = {
  command: 'limits',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 120 },
} as const

const SURFACES = ['terminal', 'desktop', 'vscode', 'mobile'] as const

// 5-часовое окно сбрасывается 2026-12-09 12:14 UTC, недельное — 2026-12-12 08:00 UTC.
type Window = { kind: string; percentUsed: number; resetsAt?: string }

const DECEMBER: Window[] = [
  { kind: 'five_hour', percentUsed: 35, resetsAt: '2026-12-09T12:14:00Z' },
  { kind: 'seven_day', percentUsed: 92, resetsAt: '2026-12-12T08:00:00Z' },
]

const seed = async (
  $: $T,
  on: OnT,
  rateLimits: Window[] = DECEMBER,
  at = '2026-12-09T10:00:00Z',
  toasts: string[] = [],
) => {
  on('clock.now', () => ({ value: Date.parse(at) }))
  on('ui.toast', (_$, e) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  on('clock.every', () => ({ value: undefined }))
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: { window: 200000 },
      rateLimits,
    },
  }))
  on('command.register', () => ({ value: { command: 'limits' } }))
  on('session.start', (_$, e) => ({ cwd: e.cwd }))
  on('session.measure', (_$, e) => ({ changed: e.changed }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
}

const texts = async ($: $T, surface: (typeof SURFACES)[number]) => {
  const ui = await $.ui.mount({ ...BAND, surface })
  const five = (await ui.find({ type: 'Text', text: /2ч 14м/ }))?.text
  const week = (await ui.find({ type: 'Text', text: /2д 22ч/ }))?.text
  const left5 = (await ui.find({ type: 'Text', text: /осталось 65%/ }))?.text
  const left7 = (await ui.find({ type: 'Text', text: /осталось 8%/ }))?.text
  await ui.unmount()
  return { five, week, left5, left7 }
}

test('by default the reset times are in Dushanbe time, on every surface', async ($, on) => {
  await seed($, on)
  for (const surface of SURFACES) {
    const t = await texts($, surface)
    expect(t.left5).toBe('осталось 65%')
    expect(t.left7).toBe('осталось 8%')
    expect(t.five).toContain('(17:14)')
    expect(t.week).toContain('(сб 12.12 13:00)')
  }
})

test('a chosen time zone is used', { options: { timeZone: 'Europe/Berlin' } }, async ($, on) => {
  await seed($, on)
  const t = await texts($, 'desktop')
  expect(t.five).toContain('(13:14)')
  expect(t.week).toContain('(сб 12.12 09:00)')
})

test('an unknown time zone falls back to UTC', { options: { timeZone: 'Mars/Olympus' } }, async ($, on) => {
  await seed($, on)
  const t = await texts($, 'terminal')
  expect(t.five).toContain('(12:14 UTC)')
  expect(t.week).toContain('(сб 12.12 08:00 UTC)')
})

test('summer time is taken into account', { options: { timeZone: 'Europe/Berlin' } }, async ($, on) => {
  // В июле Берлин живёт по UTC+2, в декабре — по UTC+1.
  await seed($, on, [
    { kind: 'five_hour', percentUsed: 35, resetsAt: '2026-07-15T12:14:00Z' },
    { kind: 'seven_day', percentUsed: 92, resetsAt: '2026-07-18T08:00:00Z' },
  ], '2026-07-15T10:00:00Z')
  const t = await texts($, 'terminal')
  expect(t.five).toContain('(14:14)')
  expect(t.week).toContain('(сб 18.07 10:00)')
})

test('a window at or under the threshold is warned about once', async ($, on) => {
  const toasts: string[] = []
  await seed($, on, DECEMBER, '2026-12-09T10:00:00Z', toasts)
  expect(toasts).toEqual(['Лимит «Неделя»: осталось 8%, сброс через 2д 22ч (сб 12.12 13:00)'])

  // Тот же недельный лимит ещё ниже: окно то же, повторного уведомления нет.
  await $.session.measure({
    context: { window: 200000 },
    rateLimits: [DECEMBER[0]!, { ...DECEMBER[1]!, percentUsed: 95 }],
    changed: ['rateLimits'],
  })
  expect(toasts.length).toBe(1)

  // 5-часовое окно опустилось до порога: одно новое уведомление.
  await $.session.measure({
    context: { window: 200000 },
    rateLimits: [{ ...DECEMBER[0]!, percentUsed: 90 }, { ...DECEMBER[1]!, percentUsed: 95 }],
    changed: ['rateLimits'],
  })
  expect(toasts).toEqual([
    'Лимит «Неделя»: осталось 8%, сброс через 2д 22ч (сб 12.12 13:00)',
    'Лимит «5 ч»: осталось 10%, сброс через 2ч 14м (17:14)',
  ])

  // После сброса недельного окна (новый resetsAt) оно снова может предупредить.
  await $.session.measure({
    context: { window: 200000 },
    rateLimits: [
      { ...DECEMBER[0]!, percentUsed: 90 },
      { kind: 'seven_day', percentUsed: 97, resetsAt: '2026-12-19T08:00:00Z' },
    ],
    changed: ['rateLimits'],
  })
  expect(toasts.length).toBe(3)
  expect(toasts[2]).toContain('Лимит «Неделя»: осталось 3%')
})

test('a threshold of 0 turns the warning off', { options: { warnAt: 0 } }, async ($, on) => {
  const toasts: string[] = []
  await seed($, on, DECEMBER, '2026-12-09T10:00:00Z', toasts)
  expect(toasts).toEqual([])
})

test('/limits answers with both windows', async ($, on) => {
  await seed($, on)
  const ran = await $.command.run(RUN)
  expect(ran.text).toBe(
    '5 ч: осталось 65%, сброс через 2ч 14м (17:14)\nНеделя: осталось 8%, сброс через 2д 22ч (сб 12.12 13:00)',
  )
})

test('/limits says when there is nothing to show yet', async ($, on) => {
  await seed($, on, [])
  const ran = await $.command.run(RUN)
  expect(ran.text).toContain('Данных о лимитах пока нет')
})
