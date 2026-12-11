import type { Register } from 'claude-code'

const text = (value: unknown, fallback: string) =>
  typeof value === 'string' && value.trim() ? value.trim() : fallback

export const register: Register = (on, options) => {
  const apps = {
    autocad: text(options.autocadPrompt, 'Работаем в AutoCAD. Спроси, что сделать.'),
    sketchup: text(options.sketchupPrompt, 'Работаем в SketchUp. Спроси, что сделать.'),
  }

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'autocad', description: 'Начать работу в AutoCAD' })
    await $.command.register({ name: 'sketchup', description: 'Начать работу в SketchUp' })

    return next(e)
  })

  on('command.run', { command: 'autocad' }, async $ => {
    void $.prompt.submit({ text: apps.autocad, asUser: true })

    return { text: 'Отправлено: AutoCAD' }
  })

  on('command.run', { command: 'sketchup' }, async $ => {
    void $.prompt.submit({ text: apps.sketchup, asUser: true })

    return { text: 'Отправлено: SketchUp' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)

    const { Box, Button } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap={1}>
        <Button
          key="autocad"
          label="📐 AutoCAD"
          variant="primary"
          onPress={() => $.prompt.submit({ text: apps.autocad, asUser: true })}
        />
        <Button
          key="sketchup"
          label="🏠 SketchUp"
          variant="primary"
          onPress={() => $.prompt.submit({ text: apps.sketchup, asUser: true })}
        />
      </Box>
    )
  })
}
