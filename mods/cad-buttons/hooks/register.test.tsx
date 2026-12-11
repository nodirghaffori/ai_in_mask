import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'cad-buttons',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20,
    bodyColumns: 100, scroll: { offset: 0, bodyRows: 20 }, view: {},
  },
} as const

test('кнопки отправляют задание на каждой поверхности', async ($, on) => {
  const sent: string[] = []
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    await ui.press({ key: 'autocad' })
    await ui.press({ key: 'sketchup' })
    await ui.unmount()
  }

  expect(sent.length).toBe(8)
  expect(sent[0]).toContain('AutoCAD')
  expect(sent[1]).toContain('SketchUp')
})

test('свой текст из настроек', { options: { autocadPrompt: 'Начерти план 1 этажа' } }, async ($, on) => {
  let got = ''
  on('prompt.submit', (_, e) => {
    got = e.text
    return { text: e.text }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'autocad' })
  expect(got).toBe('Начерти план 1 этажа')
  await ui.unmount()
})
