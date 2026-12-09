import { expect, test } from 'claude-code/testing'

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

test('the band shows both windows, on every surface', async ($, on) => {
  const base = Date.parse('2026-12-09T10:00:00Z')
  on('clock.now', () => ({ value: base }))
  on('clock.every', () => ({ value: undefined }))
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: { window: 200000 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 35, resetsAt: '2026-12-09T12:14:00Z' },
        { kind: 'seven_day', percentUsed: 92, resetsAt: '2026-12-12T08:00:00Z' },
      ],
    },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /осталось 65%/ }))?.text).toBe('осталось 65%')
    expect((await ui.find({ type: 'Text', text: /осталось 8%/ }))?.text).toBe('осталось 8%')
    expect((await ui.find({ type: 'Text', text: /2ч 14м/ }))?.text).toContain('(17:14)')
    expect((await ui.find({ type: 'Text', text: /2д 22ч/ }))?.text).toContain('сб 12.12 13:00')
    await ui.unmount()
  }
})
